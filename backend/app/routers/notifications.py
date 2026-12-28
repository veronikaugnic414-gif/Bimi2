import os
import json
import urllib.request
import urllib.error
from html import escape
from fastapi import APIRouter, HTTPException
from app.database import supabase

router = APIRouter(prefix="/notifications", tags=["Notifications"])

@router.post("/store-alert/{user_id}")
def notify_in_store(user_id: int):
    if user_id not in (1, 2):
        raise HTTPException(404, "Unknown household member.")
    sender = "Вероніка" if user_id == 1 else "Даша"
    token, chat = os.getenv("TELEGRAM_BOT_TOKEN"), os.getenv("TELEGRAM_CHAT_ID")
    if not token or not chat:
        raise HTTPException(503, "Telegram notifications are not configured.")
    try:
        res = supabase.table("shopping_list").select("item_name, amount").eq("is_crossed_out", False).execute()
        items = res.data or []
    except Exception:
        raise HTTPException(502, "Could not load the shopping list.") from None
    lines = []
    for item in items:
        line = f"  ▫️ {escape(str(item.get('item_name') or '')[:160])} ({escape(str(item.get('amount') or '1 шт')[:50])})"
        if sum(len(s) + 1 for s in lines) + len(line) > 2500:
            lines.append("  … Решта — у Bimi.")
            break
        lines.append(line)
    shopping = "\n".join(lines) or "  Список порожній, все куплено!"
    message = f"🛒 <b>{sender} вже в магазині!</b>\n\n📋 <b>Актуальний список покупок:</b>\n{shopping}\n\nЯкщо треба щось додати — напиши сюди або додай у Bimi!"
    try:
        req = urllib.request.Request(
            f"https://api.telegram.org/bot{token}/sendMessage",
            data=json.dumps({"chat_id": chat.strip(), "text": message, "parse_mode": "HTML"}).encode("utf-8"),
            headers={"Content-Type": "application/json"},
        )
        with urllib.request.urlopen(req, timeout=10) as response:
            if not json.loads(response.read().decode("utf-8")).get("ok"):
                raise ValueError("Telegram rejected message")
    except Exception:
        # Do not expose Telegram URLs, tokens, chat IDs or link content in errors.
        raise HTTPException(502, "Could not send the Telegram notification.") from None
    return {"status": "ok"}
