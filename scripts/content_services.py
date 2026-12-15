"""Merged service metadata shared by the renderer and builders."""

from services_en import SERVICES_EN
from services_id import SERVICES_ID

SERVICE_SLUGS = [
    "web-mobile",
    "enterprise-systems",
    "ui-ux-design",
    "cloud-devops",
    "ai-automation",
    "saas-development",
    "billing-payments",
    "api-integration",
]

SERVICES = {"en": SERVICES_EN, "id": SERVICES_ID}
