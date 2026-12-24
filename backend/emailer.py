import logging
import os
from html import escape

import httpx
from fastapi import HTTPException

from email_guard import _assert_safe_email

logger = logging.getLogger(__name__)
# `or`, not a default= argument: the platform sets this to "" when it has no value.
EMAIL_BASE = (os.environ.get("INTEGRATION_PROXY_URL") or "").strip() or "https://integrations.emergentagent.com"
EMAIL_FROM_NAME = "Palace Vintage Crafts"
EMAIL_REPLY_TO = "palacevintagecrafts@gmail.com"  # the shop's own inbox
BILLING_CODES = ("insufficient_credits", "integration_disabled", "daily_limit_reached")


async def send_email(*, to: list[str], subject: str, html: str, idempotency_key: str | None = None) -> str:
    """Send one email; `html` comes from a server-side template. Returns the provider id."""
    _assert_safe_email(subject, html)
    key = os.environ.get("EMERGENT_EMAIL_KEY")
    if not key:  # email_init has not run for this app
        raise HTTPException(503, "Email is not configured yet")
    payload = {"to": to, "subject": subject, "html": html, "from_name": EMAIL_FROM_NAME}
    if EMAIL_REPLY_TO:
        payload["contact_email"] = EMAIL_REPLY_TO
    if idempotency_key:
        payload["idempotency_key"] = idempotency_key
    async with httpx.AsyncClient(timeout=30) as client:
        resp = await client.post(f"{EMAIL_BASE.rstrip('/')}/api/v1/email/send",
                                 headers={"X-Email-Key": key}, json=payload)
    if resp.status_code == 202:
        return resp.json().get("id", "")
    try:
        err = resp.json()
    except ValueError:
        err = {}
    if err.get("code") in BILLING_CODES:  # the owner's account state, not a transient error
        logger.warning("Email paused: %s: %s", err.get("code"), err.get("message", ""))
        raise HTTPException(503, "Email is temporarily unavailable")
    if resp.status_code == 422:  # undeliverable recipient, or the content gate blocked it
        logger.warning("Email rejected: %s", err.get("error") or resp.text[:200])
        raise HTTPException(422, "This email could not be sent")
    if resp.status_code == 429:
        raise HTTPException(429, "Too many emails, try again in a few minutes")
    logger.error("Email send failed: %s %s", resp.status_code, resp.text[:200])
    raise HTTPException(502, "Failed to send email")


def _money(n: float) -> str:
    return f"₹{n:,.2f}".removesuffix(".00")


SHOP_PHONE = "9460467734"


async def send_offer_confirmation(offer: dict) -> str:
    """Tell the buyer their offer arrived. Only the shop's own piece data goes in: nothing the buyer typed."""
    site = os.environ["SITE_URL"].rstrip("/")
    html = (
        '<table role="presentation" width="100%" style="background:#FAF8F5"><tr><td style="padding:32px 24px;font-family:Georgia,serif">'
        '<p style="font-size:22px;color:#1A1918;margin:0 0 16px">We received your offer</p>'
        f'<p style="font-family:Arial,sans-serif;font-size:15px;color:#1A1918;line-height:1.6;margin:0">Your offer of <strong>{_money(offer["amount"])}</strong> for '
        f'<a href="{site}/piece/{escape(offer["product_slug"], quote=True)}" style="color:#8C6F38">{escape(offer["product_title"])}</a> has reached us. '
        'We will reply by email or phone.</p>'
        f'<p style="font-family:Arial,sans-serif;font-size:14px;color:#6E6B65;line-height:1.6;margin:20px 0 0">Questions? Reply to this email or call {SHOP_PHONE}.</p>'
        f'<p style="font-size:12px;color:#888;font-family:Arial,sans-serif;margin-top:28px">Sent by {escape(EMAIL_FROM_NAME)} because an offer was sent with this email address. '
        'If that was not you, ignore this email. We never ask for your password or card details by email.</p>'
        '</td></tr></table>')
    return await send_email(to=[offer["email"]], subject=f"We received your offer: {EMAIL_FROM_NAME}",
                            html=html, idempotency_key=f'offer-confirm-{offer["id"]}')


async def send_offer_alert(offer: dict) -> str:
    """Tell the owner about a new offer. The offer is already saved, so the caller records how this went."""
    site = os.environ["SITE_URL"].rstrip("/")
    rows = "".join(
        f'<tr><td style="padding:6px 16px 6px 0;color:#6E6B65;font-size:13px">{label}</td>'
        f'<td style="padding:6px 0;font-size:15px;color:#1A1918">{value}</td></tr>'
        for label, value in [
            ("Piece", escape(offer["product_title"])),
            ("Offer", f'<strong>{_money(offer["amount"])}</strong> (asking {_money(offer["ask_price"])})'),
            ("Buyer", escape(offer["name"])),
            ("Email", f'<a href="mailto:{escape(offer["email"], quote=True)}" style="color:#8C6F38">Email the buyer</a>: {escape(offer["email"])}'),
            ("Phone", escape(offer["phone"])),
        ])
    html = (
        '<table role="presentation" width="100%" style="background:#FAF8F5"><tr><td style="padding:32px 24px;font-family:Georgia,serif">'
        '<p style="font-size:22px;color:#1A1918;margin:0 0 16px">New offer received</p>'
        f'<table role="presentation" style="font-family:Arial,sans-serif">{rows}</table>'
        f'<p style="margin:24px 0 0;font-family:Arial,sans-serif"><a href="{site}/admin" style="background:#141413;color:#F5F2EB;padding:12px 22px;text-decoration:none;font-size:13px">Open your offers list</a></p>'
        f'<p style="font-size:12px;color:#888;font-family:Arial,sans-serif;margin-top:28px">Sent by {escape(EMAIL_FROM_NAME)} because a visitor sent an offer on your shop.</p>'
        '</td></tr></table>')
    return await send_email(to=[os.environ["OFFER_ALERT_EMAIL"]],
                            subject=f'New offer: {_money(offer["amount"])} for {offer["product_title"][:80]}',
                            html=html, idempotency_key=f'offer-alert-{offer["id"]}')
