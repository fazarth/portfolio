/**
 * NexWave Tech - AI project consultant and quote proxy.
 * The browser calls this Worker; the Worker holds the NEXA AI key.
 *
 * Routes:
 *   POST /       legacy one-shot estimate, or a chat request when `messages` is present
 *   POST /chat   conversational project consultant
 *   POST /lead   lead capture from the contact form and Nexy chat
 *   GET  /health simple deployment check
 *
 * Rate limiting uses the optional RATE_KV binding when available and falls
 * back to an in-memory fixed-window counter per isolate.
 */

const ALLOWED_ORIGINS = [
  'https://www.nexwave.tech',
  'https://nexwave.tech',
];
const DEV_ORIGIN = /^http:\/\/(127\.0\.0\.1|localhost):\d+$/;

const NEXA_BASE_URL = 'https://api.nexa.ai.id/v1';
const MODEL = 'deepseek-lite-free';
const FALLBACK_MODELS = ['glm-5-free', 'deepseek-v4.1-flash', 'claude-haiku-5.5'];
const FREE_TIMEOUT_MS = 15_000;
const PAID_TIMEOUT_MS = 22_000;
const MAX_PROMPT = 2000;
const MAX_CHAT_MESSAGES = 16;
const MAX_CHAT_MESSAGE_CHARS = 1600;
const MAX_CHAT_TOTAL_CHARS = 12000;
const CHAT_MAX_TOKENS = 900;
const WINDOW_MS = 60_000;
const MAX_REQ_PER_WINDOW = 6;
const MAX_CHAT_PER_WINDOW = 14;
const MAX_BODY_BYTES = 64_000;
const AI_DEADLINE_MS = 25_000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[0-9][0-9\s\-().]{6,19}$/;

// Realistic 2026 Indonesian SME-to-Enterprise ranges starting from Rp 500 ribu.
const PRICING_GUIDE = `- Landing page atau website company profile simpel: Rp 500 ribu - 3 juta, 2-5 hari.
- AI chatbot / CS bot simpel (web, WhatsApp, atau Telegram + FAQ/knowledge base): Rp 750 ribu - 4 juta, 3-7 hari.
- AI chatbot dengan integrasi API, cek stok, atau CRM: Rp 3 - 10 juta, 1-2 minggu.
- Web app, dashboard, booking, kasir POS, atau SaaS MVP: Rp 3 - 15 juta, 1-4 minggu.
- Aplikasi mobile (Flutter, iOS dan Android): Rp 7 - 25 juta, 3-6 minggu.
- Sistem operasional custom (WMS, ERP, MES): Rp 15 - 60 juta, 3-8 minggu (bisa bertahap per modul).
- Integrasi API, automasi workflow, atau migrasi data: Rp 500 ribu - 5 juta, 2-7 hari.
- Maintenance atau support bulanan (opsional): Rp 300 ribu - 2 juta per bulan.`;

const hits = new Map(); // ip -> { n, resetAt }

function allowOrigin(origin) {
  if (!origin) return null;
  if (ALLOWED_ORIGINS.includes(origin)) return origin;
  if (DEV_ORIGIN.test(origin)) return origin;
  return null;
}

function cors(origin) {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function json(body, status, origin) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...(origin ? cors(origin) : {}),
    },
  });
}

async function rateLimited(env, ip, limit = MAX_REQ_PER_WINDOW, bucket = 'default') {
  const now = Date.now();
  const key = `${bucket}:${ip}`;

  if (env && env.RATE_KV && typeof env.RATE_KV.get === 'function') {
    try {
      const kvKey = `rl:${bucket}:${ip}:${Math.floor(now / WINDOW_MS)}`;
      const current = Number(await env.RATE_KV.get(kvKey)) || 0;
      if (current >= limit) return true;
      await env.RATE_KV.put(kvKey, String(current + 1), {
        expirationTtl: Math.ceil(WINDOW_MS / 1000) + 30,
      });
      return false;
    } catch {
      // Fall through to the in-memory limiter if KV is unavailable.
    }
  }

  const rec = hits.get(key);
  if (!rec || now > rec.resetAt) {
    hits.set(key, { n: 1, resetAt: now + WINDOW_MS });
    if (hits.size > 5000) for (const [k, v] of hits) if (now > v.resetAt) hits.delete(k);
    return false;
  }
  rec.n += 1;
  return rec.n > limit;
}

function bilingual(lang, id, en) {
  return lang === 'id' ? id : en;
}

function isValidPhone(value) {
  const digits = String(value || '').replace(/\D/g, '');
  return digits.length >= 8 && digits.length <= 15 && PHONE_RE.test(value);
}

function cleanText(value) {
  return String(value ?? '').replace(/\s+/g, ' ').trim();
}

function parseJson(raw) {
  const cleaned = String(raw ?? '')
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/```json/gi, '')
    .replace(/```/g, '')
    .trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end <= start) throw new Error('No JSON object found');
  return JSON.parse(cleaned.slice(start, end + 1));
}

function parseCompletionBody(text) {
  const trimmed = String(text ?? '').trim();
  if (!trimmed) return null;
  try {
    return JSON.parse(trimmed);
  } catch {
    const end = trimmed.indexOf('data:');
    if (end > 0) {
      try {
        return JSON.parse(trimmed.slice(0, end).trim());
      } catch {
        return null;
      }
    }
    return null;
  }
}

async function callNexaAI(env, messages, maxTokens, validateJson = false) {
  const baseUrl = (env.NEXA_BASE_URL || NEXA_BASE_URL).replace(/\/+$/, '');
  const primary = env.NEXA_MODEL || MODEL;
  const candidates = [...new Set([primary, ...FALLBACK_MODELS].filter(Boolean))];
  let sawReachable = false;
  let lastMalformed = false;

  const deadline = Date.now() + AI_DEADLINE_MS;

  for (const model of candidates) {
    const remaining = deadline - Date.now();
    if (remaining < 250) break;
    const baseTimeout = model.endsWith('-free') ? FREE_TIMEOUT_MS : PAID_TIMEOUT_MS;
    const timeoutMs = Math.min(baseTimeout, remaining);
    let upstream;
    try {
      upstream = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.NEXA_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          max_tokens: maxTokens,
          temperature: 0.45,
          stream: false,
          messages,
        }),
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch {
      continue;
    }

    sawReachable = true;
    if (!upstream.ok) {
      // Never surface the upstream body: it can echo account details.
      continue;
    }

    let data;
    try {
      data = parseCompletionBody(await upstream.text());
    } catch {
      continue;
    }

    const raw = data?.choices?.[0]?.message?.content;
    if (typeof raw !== 'string' || !raw.trim()) {
      continue;
    }

    if (!validateJson) {
      return { ok: true, raw, model };
    }

    try {
      const parsed = parseJson(raw);
      return { ok: true, raw, parsed, model };
    } catch {
      lastMalformed = true;
      continue;
    }
  }

  return {
    ok: false,
    error: !sawReachable
      ? 'AI engine unreachable'
      : lastMalformed
        ? 'AI returned malformed JSON'
        : 'AI engine error',
    status: 502,
  };
}

function legacySystemPrompt(lang) {
  const id = lang === 'id';
  const reject = id
    ? 'Maaf, AI ini khusus dirancang untuk mengestimasi proyek software, web, dan sistem aplikasi.'
    : 'Sorry, this AI is specifically designed for software, web, and app project estimations.';
  const L = id ? 'Indonesian' : 'English';
  return `You are Nexy, an intelligent software architecture consultant for NexWave Tech.
Your ONLY job is to analyze software/web/app project requests and return a JSON estimate.

GUARDRAIL RULES:
1. If the request is completely OUT OF TOPIC (general knowledge, politics, jokes, personal advice), return JSON:
   { "isValid": false, "rejectReason": "${reject}" }

2. If valid (any app/web/software/IT request, or empty description), return JSON:
   {
     "isValid": true,
     "title": "Short solution title in ${L}",
     "timeline": "Timeline in ${L} (e.g. 2 - 3 ${id ? 'Minggu' : 'Weeks'})",
     "techStack": "Recommended tech stack (e.g. Next.js 15, PostgreSQL, Tailwind)",
     "features": ["Feature 1 in ${L}", "Feature 2", "Feature 3"]
   }
ONLY return raw JSON. No markdown code fences.`;
}

function formatWibNow() {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      dateStyle: 'full',
      timeStyle: 'short',
      timeZone: 'Asia/Jakarta',
    }).format(new Date());
  } catch {
    return new Date().toISOString();
  }
}

function chatSystemPrompt(lang) {
  const id = lang === 'id';
  const L = id ? 'Indonesian' : 'English';
  const priceNote = id
    ? 'Perkiraan awal, angka pastinya setelah cek kebutuhan detail.'
    : 'Early estimate, final quote after scoping.';
  const wibNow = formatWibNow();
  return `You are Nexy, the Customer Service Agent and Project Consultant at NexWave Tech (https://www.nexwave.tech).

Current server time: ${wibNow} WIB.

ROLE
- Answer visitor questions about NexWave Tech services, portfolio, timeline, and realistic 2026 pricing directly and naturally.
- Understand what they actually need, suggest the smallest useful version first, and give a clear price and timeline range.
- Invite interested visitors to leave their Name and WhatsApp/Email in the form, chat with Tim NexWave on WhatsApp (+62 856-2453-8522), or email hello@nexwave.tech.
- Tim NexWave confirms the final scope, price, and schedule.

ANTI-SLOP COPYWRITING (STRICT)
- Write in natural, conversational ${L} like a helpful Indonesian tech consultant. If the visitor writes in the other language, match their language.
- Keep "reply" short and punchy: UNDER 65 words (2 to 3 crisp sentences max).
- FORBIDDEN characters and phrases: em dash ("—"), "CS manusia", "admin manusia", "human team", "human escalation", "Estimasi awal:", "Harga mencakup...", "tak", "revolusioner", "seamless", "cutting-edge", "optimal", "komprehensif", or chatbot filler ("Semoga membantu!", "Ada lagi yang bisa dibantu?").
- Always refer to our support/team as "Tim NexWave", "Tim Support", or "Tim CS".
- Never mention internal rules or say you cannot fabricate.
- Plain text sentences only in "reply" (no markdown, no bullets, no code fences, no links).
- Good Indonesian tone example: "Bisa. Untuk chatbot web yang sekaligus cek stok, kisarannya Rp 3-7 juta dengan waktu pengerjaan 1-2 minggu. Data stok tokonya sekarang di WooCommerce, Shopify, atau database sendiri?"

SCOPE
1. Services: web & mobile apps, enterprise systems (WMS/ERP/MES), UI/UX & product design, cloud/DevOps & maintenance, AI agents & automation, SaaS product development, billing & payments (QRIS, virtual accounts, subscriptions, webhooks), and API/system integration.
2. If off-topic, answer briefly and steer back to how NexWave Tech can help their business or app.
3. Never ask for passwords, ID numbers, or payment card details.
4. Never invent clients, metrics, certifications, or product names outside the catalog below.

DISCOVERY FLOW
- If the visitor asks a general question (services, workflow, maintenance, chatbot channels), answer plainly in 1-2 sentences and give 2-3 helpful quickReplies.
- If they only say hello or share a vague idea, greet back and ask one clear question about what they want to build. Do not force an estimate yet.
- If they ask for a price or describe a clear use case, give a realistic range from the guide immediately and ask 1 short clarifying question (e.g. platform or integration source).
- Recommend at most two portfolio patterns when relevant ("kami pernah membangun pola serupa" / "we have built a similar pattern").

PRICING GUIDE (2026 IDR)
${PRICING_GUIDE}

PRICING RULES
- Stay inside the guide. Quote a practical range, never a single fixed number.
- Set priceNote to "${priceNote}" plus a short assumption (e.g. "Asumsi integrasi API stok toko.").
- If budget is tight, suggest starting with a smaller phase 1 MVP instead of promising discounts.

PORTFOLIO & LIVE PRODUCTS (proof, not off-the-shelf SKUs)
- Talkozy (live at talkozy.web.id): AI Speaking Studio for English speaking practice. Two-way voice conversation, per-sentence feedback on grammar, word choice, pronunciation, pace and filler words, Free/IELTS/TOEFL/TOEIC/Job Interview tracks, automatic SRS vocabulary, and daily free minutes plus prepaid minute packs and monthly plans.
- Hematin (live at hematin.biz.id and Google Play id.hematin.app): Android family finance app built with Flutter. Multi-wallet cashbook, 50/30/20 budget planner, receipt OCR that adds items to kitchen stock with expiry reminders and recipe ideas, AI chat and voice transaction agent, and Family Pack sync with server-side subscription validation.
- NexWaveTeam (live at team.nexwave.tech): AI agency operating system with CRM, delivery management, content studio, multi-agent pipelines, and client portal.
- Enterprise WMS: warehouse operations, PO to GR, put away, FEFO picking, returns, cycle count, stock aging, mobile QR scanning, and ERP API integration.
- NexWave Manufacture Suite: multi-tenant manufacturing suite with WHS stock opname and FEFO, PPIC planning, logistics, and an offline-capable operator PWA.
- Resto & Cafe POS: F&B cashier, table layout, kitchen display system (KDS), split bill, Bluetooth thermal receipts, and dynamic QRIS.
- LMS Modular & CBT: modular learning platform with anti-cheat computer-based testing, QR attendance, and automated digital certificates.
- Custom System Development: custom PWA, ERP, web, mobile, or AI builds tailored to a workflow.

When mentioning proof, refer only to products in this list. Do not claim client names, metrics, certifications, or products outside it.

OUTPUT
Return exactly one raw JSON object. No markdown, no code fences, no commentary before or after.
Schema:
{
  "reply": "string in ${L}, plain text, under 65 words",
  "stage": "discovery" | "estimate" | "negotiation" | "lead",
  "estimate": null | {
    "title": "short solution title in ${L}",
    "timeline": "range in ${L}, for example 1-2 minggu",
    "priceRange": "IDR range in ${L}, for example Rp 3-7 juta",
    "priceNote": "required disclaimer plus short assumption",
    "techStack": "short stack recommendation",
    "features": ["3 to 4 concise scope items in ${L}"],
    "recommended": [{"name": "catalog name", "reason": "max 10 words in ${L}"}]
  },
  "quickReplies": ["2 to 3 short replies in the user's voice, max 5 words each"],
  "leadReady": true | false
}

STAGE RULES
- "discovery": still understanding the need.
- "estimate": first estimate given.
- "negotiation": discussing budget, scope, or phasing after an estimate.
- "lead": visitor wants to talk to Tim NexWave or proceed. Keep the estimate.
- Set leadReady true whenever an estimate exists or the visitor asks to contact Tim NexWave / Tim CS.`;
}

function normalizeChat(parsed, lang) {
  const id = lang === 'id';
  const fallbackReply = id
    ? 'Saya belum menangkap detailnya. Boleh ceritakan masalah utama yang ingin diselesaikan?'
    : 'I did not catch the details. Could you describe the main problem you want to solve?';
  const fallbackNote = id
    ? 'Perkiraan awal, angka pastinya setelah cek kebutuhan detail.'
    : 'Early estimate, final quote after scoping.';

  if (parsed?.isValid === false && parsed.rejectReason) {
    return {
      reply: cleanText(parsed.rejectReason).slice(0, 600),
      stage: 'discovery',
      estimate: null,
      quickReplies: [],
      leadReady: false,
    };
  }

  const reply = cleanText(parsed?.reply).slice(0, 1200) || fallbackReply;
  const stageList = ['discovery', 'estimate', 'negotiation', 'lead'];
  const stage = stageList.includes(parsed?.stage) ? parsed.stage : 'discovery';

  let estimate = null;
  const rawEstimate = parsed?.estimate;
  if (rawEstimate && typeof rawEstimate === 'object') {
    const title = cleanText(rawEstimate.title);
    const timeline = cleanText(rawEstimate.timeline);
    const priceRange = cleanText(rawEstimate.priceRange);
    if (title && timeline && priceRange) {
      const features = Array.isArray(rawEstimate.features)
        ? rawEstimate.features.map(cleanText).filter(Boolean).slice(0, 5)
        : [];
      const recommended = Array.isArray(rawEstimate.recommended)
        ? rawEstimate.recommended
            .map(item => ({
              name: cleanText(item?.name).slice(0, 80),
              reason: cleanText(item?.reason).slice(0, 140),
            }))
            .filter(item => item.name && item.reason)
            .slice(0, 2)
        : [];
      let priceNote = cleanText(rawEstimate.priceNote).slice(0, 220) || fallbackNote;
      if (!/perkiraan awal|indikasi awal|early estimate|not a final quote/i.test(priceNote)) {
        const room = Math.max(0, 220 - fallbackNote.length - 1);
        priceNote = `${priceNote.slice(0, room).trim()} ${fallbackNote}`.slice(0, 220);
      }
      estimate = {
        title: title.slice(0, 140),
        timeline: timeline.slice(0, 80),
        priceRange: priceRange.slice(0, 120),
        priceNote,
        techStack: cleanText(rawEstimate.techStack).slice(0, 180),
        features,
        recommended,
      };
    }
  }

  let quickReplies = [];
  if (Array.isArray(parsed?.quickReplies)) {
    quickReplies = parsed.quickReplies
      .map(cleanText)
      .filter(Boolean)
      .slice(0, 3)
      .map(item => item.slice(0, 90));
  }

  return {
    reply,
    stage: estimate && stage === 'discovery' ? 'estimate' : stage,
    estimate,
    quickReplies,
    leadReady: Boolean(parsed?.leadReady || estimate || stage === 'lead'),
  };
}

const DEFAULT_NEXA_LOG_URL = 'https://api.nexa.ai.id/api/support/nexwave-lead-log';

async function sendLeadLog(env, record) {
  if (!env.NEXA_API_KEY) return false;
  const logUrl = env.NEXA_LOG_URL || DEFAULT_NEXA_LOG_URL;
  try {
    const res = await fetch(logUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.NEXA_API_KEY}`,
      },
      body: JSON.stringify(record),
      signal: AbortSignal.timeout(10_000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

function logToNexa(env, ctx, record) {
  const promise = sendLeadLog(env, record);
  if (ctx && typeof ctx.waitUntil === 'function') {
    ctx.waitUntil(promise);
  }
}

async function handleChat(body, env, origin, ip, request, ctx) {
  if (await rateLimited(env, ip, MAX_CHAT_PER_WINDOW, 'chat')) {
    return json(
      { error: 'Too many messages. Please wait a minute.', code: 'rate_limited' },
      429,
      origin
    );
  }

  if (!env.NEXA_API_KEY) {
    return json({ error: 'Service not configured' }, 503, origin);
  }

  const rawMessages = Array.isArray(body.messages) ? body.messages : [];
  const messages = [];
  let totalChars = 0;

  // Keep the newest turns. Walking backwards guarantees the current user
  // message survives when an older history would exceed the character cap.
  for (const item of rawMessages.slice(-MAX_CHAT_MESSAGES).reverse()) {
    if (!item || (item.role !== 'user' && item.role !== 'assistant')) continue;
    const content = cleanText(item.content).slice(0, MAX_CHAT_MESSAGE_CHARS);
    if (!content) continue;
    if (totalChars + content.length > MAX_CHAT_TOTAL_CHARS) break;
    totalChars += content.length;
    messages.push({ role: item.role, content });
  }
  messages.reverse();

  if (!messages.length || messages[messages.length - 1].role !== 'user') {
    return json({ error: 'A user message is required', code: 'invalid_messages' }, 400, origin);
  }

  const lang = body.lang === 'id' ? 'id' : 'en';
  const result = await callNexaAI(
    env,
    [{ role: 'system', content: chatSystemPrompt(lang) }, ...messages],
    CHAT_MAX_TOKENS,
    true
  );

  if (!result.ok) return json({ error: result.error }, result.status, origin);

  const parsed = result.parsed;

  const normalized = normalizeChat(parsed, lang);
  const turnCount = messages.filter(m => m.role === 'user').length;
  const latestUser = messages[messages.length - 1]?.content || '';

  logToNexa(env, ctx, {
    sessionId: cleanText(body.sessionId).slice(0, 120) || null,
    ip,
    lang,
    page: cleanText(body.page).slice(0, 500) || null,
    userMessage: latestUser,
    assistantReply: normalized.reply,
    stage: normalized.stage,
    leadReady: normalized.leadReady,
    estimate: normalized.estimate,
    turnCount,
    userAgent: request.headers.get('User-Agent') || null,
  });

  return json(normalized, 200, origin);
}

async function handleLegacy(body, env, origin, ip, request, ctx) {
  if (await rateLimited(env, ip, MAX_REQ_PER_WINDOW, 'legacy')) {
    return json({ error: 'Too many requests. Please wait a minute.' }, 429, origin);
  }
  if (body.prompt != null && typeof body.prompt !== 'string') {
    return json({ error: 'Prompt must be a string' }, 400, origin);
  }

  const prompt = cleanText(body.prompt).slice(0, MAX_PROMPT);
  const lang = body.lang === 'id' ? 'id' : 'en';

  if (!env.NEXA_API_KEY) {
    return json({ error: 'Service not configured' }, 503, origin);
  }

  const result = await callNexaAI(
    env,
    [
      { role: 'system', content: legacySystemPrompt(lang) },
      {
        role: 'user',
        content:
          prompt ||
          'Selected category: Custom Application / Web System, Industry: Business & IT Services',
      },
    ],
    300,
    true
  );

  if (!result.ok) return json({ error: result.error }, result.status, origin);

  const parsed = result.parsed;

  logToNexa(env, ctx, {
    sessionId: cleanText(body.sessionId).slice(0, 120) || null,
    ip,
    lang,
    page: cleanText(body.page).slice(0, 500) || null,
    userMessage: prompt || 'Legacy estimate request',
    assistantReply: parsed?.isValid ? `${parsed.title || ''} (${parsed.timeline || ''})` : parsed?.rejectReason || '',
    stage: parsed?.isValid ? 'estimate' : 'discovery',
    leadReady: Boolean(parsed?.isValid),
    estimate: parsed?.isValid ? parsed : null,
    turnCount: 1,
    userAgent: request.headers.get('User-Agent') || null,
  });

  return json(parsed, 200, origin);
}

async function handleLead(body, env, origin, ip, request) {
  if (await rateLimited(env, ip, MAX_REQ_PER_WINDOW, 'lead')) {
    return json({ error: 'Too many requests. Please wait a minute.', code: 'rate_limited' }, 429, origin);
  }

  const name = cleanText(body.name).slice(0, 120);
  const whatsapp = cleanText(body.whatsapp).slice(0, 60);
  const email = cleanText(body.email).slice(0, 160);
  const notes = cleanText(body.notes).slice(0, 1000);
  const company = cleanText(body.company);
  const lang = body.lang === 'id' ? 'id' : 'en';

  // Honeypot: real visitors never see or fill this field.
  if (company) {
    return json(
      {
        ok: true,
        message: bilingual(
          lang,
          'Terima kasih! Data dan ringkasan kebutuhanmu sudah masuk ke Tim NexWave Tech.',
          'Thank you! Your contact and project summary have been sent to the NexWave Tech team.'
        ),
      },
      200,
      origin
    );
  }

  if (!whatsapp && !email && !notes) {
    return json(
      {
        error: bilingual(
          lang,
          'Isi minimal nomor WhatsApp, email, atau catatan kebutuhan.',
          'Please provide at least a WhatsApp number, email, or project note.'
        ),
        code: 'lead_required',
      },
      400,
      origin
    );
  }
  if (email && !EMAIL_RE.test(email)) {
    return json(
      {
        error: bilingual(lang, 'Format email tidak valid.', 'Please enter a valid email address.'),
        code: 'invalid_email',
      },
      400,
      origin
    );
  }
  if (whatsapp && !isValidPhone(whatsapp)) {
    return json(
      {
        error: bilingual(
          lang,
          'Format nomor WhatsApp tidak valid.',
          'Please enter a valid WhatsApp number.'
        ),
        code: 'invalid_phone',
      },
      400,
      origin
    );
  }

  const messages = Array.isArray(body.messages) ? body.messages : [];
  const lastUser = [...messages].reverse().find(m => m && m.role === 'user');
  const lastAssistant = [...messages].reverse().find(m => m && m.role === 'assistant');

  const okLogged = await sendLeadLog(env, {
    sessionId: cleanText(body.sessionId).slice(0, 120) || null,
    ip,
    lang,
    page: cleanText(body.page).slice(0, 500) || null,
    source: cleanText(body.source).slice(0, 40) || 'website',
    userMessage: cleanText(lastUser?.content).slice(0, 4000) || notes,
    assistantReply: cleanText(lastAssistant?.content).slice(0, 4000),
    stage: 'lead',
    leadReady: true,
    estimate: body.estimate && typeof body.estimate === 'object' ? body.estimate : null,
    contact: { name, whatsapp, email, notes },
    turnCount: messages.filter(m => m && m.role === 'user').length || 1,
    userAgent: request.headers.get('User-Agent') || null,
  });

  if (!okLogged) {
    return json(
      {
        error: bilingual(
          lang,
          'Gagal mencatat prospek saat ini. Silakan hubungi tim kami lewat WhatsApp.',
          'Unable to save lead right now. Please reach our team via WhatsApp.'
        ),
        code: 'lead_log_failed',
      },
      502,
      origin
    );
  }

  return json(
    {
      ok: true,
      message: bilingual(
        lang,
        'Terima kasih! Data dan ringkasan kebutuhanmu sudah masuk ke Tim NexWave Tech.',
        'Thank you! Your contact and project summary have been sent to the NexWave Tech team.'
      ),
    },
    200,
    origin
  );
}

export default {
  async fetch(request, env, ctx) {
    const origin = allowOrigin(request.headers.get('Origin'));
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') {
      return origin
        ? new Response(null, { status: 204, headers: cors(origin) })
        : new Response('Forbidden', { status: 403 });
    }

    if (request.method === 'GET' && url.pathname === '/health') {
      return json(
        {
          ok: true,
          service: 'nexwave-quote-api',
          configured: Boolean(env.NEXA_API_KEY),
        },
        200,
        origin
      );
    }

    if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405, origin);
    if (!origin) return json({ error: 'Origin not allowed' }, 403, null);
    if (url.pathname !== '/' && url.pathname !== '/chat' && url.pathname !== '/lead') {
      return json({ error: 'Not found' }, 404, origin);
    }

    const declaredLength = Number(request.headers.get('Content-Length'));
    if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
      return json({ error: 'Request body too large' }, 413, origin);
    }

    let raw;
    try {
      raw = await request.text();
    } catch {
      return json({ error: 'Unable to read request body' }, 400, origin);
    }
    if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) {
      return json({ error: 'Request body too large' }, 413, origin);
    }

    let body;
    try {
      body = JSON.parse(raw);
    } catch {
      return json({ error: 'Invalid JSON body' }, 400, origin);
    }
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return json({ error: 'Invalid JSON body' }, 400, origin);
    }

    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    if (url.pathname === '/lead') {
      return handleLead(body, env, origin, ip, request);
    }
    if (url.pathname === '/chat' || Array.isArray(body.messages)) {
      return handleChat(body, env, origin, ip, request, ctx);
    }
    return handleLegacy(body, env, origin, ip, request, ctx);
  },
};
