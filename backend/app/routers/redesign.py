"""Persistent API for the redesigned household client."""
from datetime import date as Date, datetime
from concurrent.futures import ThreadPoolExecutor
from contextvars import ContextVar, copy_context
from time import perf_counter, time
import logging
from postgrest.exceptions import APIError
from httpx import RequestError
from zoneinfo import ZoneInfo
from typing import Annotated, Literal
from uuid import UUID
import os
import hmac
import secrets
import re
from fastapi import APIRouter, Depends, Header, HTTPException
from pydantic import BaseModel, Field
from app.database import supabase

# Device credentials are signed with the server-only Supabase secret and bound
# to the current household key. Never persist the raw household password.
DEVICE_LIFETIME = 365 * 24 * 60 * 60

def _device_secret(household_key: str) -> bytes | None:
    secret = os.getenv("BIMI_DEVICE_SIGNING_SECRET") or os.getenv("SUPABASE_KEY")
    if not secret:
        return None
    return hmac.digest(secret.encode(), b"bimi-device-v1:" + household_key.encode(), "sha256")

def configured_households():
    primary = os.getenv("BIMI_HOUSEHOLD_KEY", "")
    guest = os.getenv("BIMI_GUEST_HOUSEHOLD_KEY", "")
    homes = {"primary": primary} if primary else {}
    # Never enable the second home without distinct, strong credentials.
    if primary and len(guest) >= 24 and not hmac.compare_digest(primary.encode(), guest.encode()):
        homes["guest"] = guest
    return homes

def match_household(raw_key: str = "", token: str = "") -> str | None:
    for home, key in configured_households().items():
        if raw_key and hmac.compare_digest(key.encode(), raw_key.encode()):
            return home
        if token and valid_device_token(token, key):
            return home
    return None

def issue_device_token(raw_key: str) -> str | None:
    home = match_household(raw_key)
    if home is None:
        return None
    household_key = configured_households()[home]
    secret = _device_secret(household_key)
    if secret is None:
        return None
    payload = f"v1.{int(time()) + DEVICE_LIFETIME}.{secrets.token_urlsafe(24)}"
    signature = hmac.digest(secret, payload.encode(), "sha256").hex()
    return f"{payload}.{signature}"

def valid_device_token(token: str, household_key: str) -> bool:
    if not isinstance(token, str) or len(token) > 256:
        return False
    secret = _device_secret(household_key)
    if secret is None:
        return False
    try:
        version, expiry, nonce, signature = token.split(".")
        if version != "v1" or not nonce or not expiry.isascii() or not expiry.isdigit():
            return False
        now = int(time())
        if not now < int(expiry) <= now + DEVICE_LIFETIME:
            return False
        expected = hmac.digest(secret, f"{version}.{expiry}.{nonce}".encode(), "sha256").hex()
        return hmac.compare_digest(expected.encode(), signature.encode())
    except (ValueError, UnicodeError):
        return False

def authorize(
    x_household_key: Annotated[str, Header()] = "",
    x_household_token: Annotated[str, Header()] = "",
):
    key = os.getenv("BIMI_HOUSEHOLD_KEY")
    if not key:
        raise HTTPException(503, "Household access key has not been configured on the server.")
    if hmac.compare_digest(key.encode(), x_household_key.encode()):
        return
    if x_household_token and valid_device_token(x_household_token, key):
        return
    raise HTTPException(401, "Enter your household access key.")

_household = ContextVar("bimi_household", default="primary")

async def authorize_household(
    x_household_key: Annotated[str, Header()] = "",
    x_household_token: Annotated[str, Header()] = "",
):
    if not configured_households():
        raise HTTPException(503, "Household access key has not been configured on the server.")
    home = match_household(x_household_key, x_household_token)
    if home is None:
        raise HTTPException(401, "Enter your household access key.")
    scope = _household.set(home)
    try:
        yield
    finally:
        _household.reset(scope)

def household_info():
    guest = _household.get() == "guest"
    return {"id": "guest" if guest else "primary",
            "names": ([os.getenv("BIMI_GUEST_MEMBER_1", "Кіра"), os.getenv("BIMI_GUEST_MEMBER_2", "Хлопець Кіри")] if guest else ["Veronika", "Dasha"]),
            "telegram": not guest}

def household_db():
    # Explicit schema selection; no fallback to public on failure.
    return supabase.schema("bimi_guest") if _household.get() == "guest" else supabase

router = APIRouter(prefix="/v2", tags=["Bimi redesign"], dependencies=[Depends(authorize_household)])

@router.get("/session")
def session():
    return household_info()
Member = Literal["veronika", "dasha"]
MealType = Literal["breakfast", "lunch", "dinner", "snack"]
ListName = Literal["calendar", "finance", "shopping", "fridge", "menu", "recipes", "points", "logs", "chores"]
USERS = {"veronika": 1, "dasha": 2}
NAMES = {v: k for k, v in USERS.items()}
TABLES = {"calendar": "calendar_events", "finance": "expenses", "shopping": "shopping_list",
          "fridge": "fridge_items", "menu": "bimi_meals", "recipes": "recipes",
          "points": "duty_tasks", "logs": "duty_logs", "chores": "cleaning_checklist"}

def rows(table, order="id", **filters):
    result = []
    for offset in range(0, 1000000, 1000):
        query = household_db().table(table).select("*")
        for col, val in filters.items():
            query = query.eq(col, val)
        page = query.order(order).range(offset, offset+999).execute().data or []
        result.extend(page)
        if len(page) < 1000:
            return result
    raise HTTPException(503, "Too many records to load safely.")

def local_day(value):
    if not value:
        return None
    try:
        return datetime.fromisoformat(value.replace("Z", "+00:00")).astimezone(ZoneInfo("Europe/Kyiv")).date().isoformat() if "T" in value else value[:10]
    except (TypeError, ValueError):
        return value[:10]

def ingredient_name(x):
    return str(x.get("name") or x.get("ingredient_name") or "") if isinstance(x, dict) else str(x)

def to_entry(kind, row):
    e = {"id": str(row["id"])}
    if kind == "calendar":
        e.update(name=row["title"], date=row["event_date"], time=(row.get("event_time") or "")[:5], member=NAMES.get(row.get("assigned_user_id")), detail=row.get("description") or "")
    elif kind == "finance":
        e.update(name=row["description"], amount=float(row["amount"]), date=row.get("expense_date") or local_day(row.get("created_at")), member=NAMES.get(row.get("payer_id")))
    elif kind == "shopping":
        e.update(name=row["item_name"], done=bool(row.get("is_crossed_out")), detail=row.get("amount") or "")
    elif kind == "fridge":
        e.update(name=row["item_name"], date=row.get("expires_on"), detail=row.get("quantity") or "")
    elif kind == "menu":
        e.update(name=row["title"], date=row["meal_date"], recipe=str(row["recipe_id"]) if row.get("recipe_id") is not None else "", mealType=row.get("meal_type"))
    elif kind == "recipes":
        e.update(name=row["title"], detail=", ".join(ingredient_name(i) for i in (row.get("ingredients") or [])), instructions=row.get("instructions") or "", mealType=row.get("meal_type"))
    elif kind == "points":
        e.update(name=row["title"], amount=int(row["points"]), instructions=row.get("instructions") or "")
    elif kind == "logs":
        e.update(name=row["task_title"], amount=int(row["points"]), member=NAMES.get(row.get("user_id")), date=local_day(row.get("completed_at")), taskId=str(row["task_id"]) if row.get("task_id") else None)
    elif kind == "chores":
        e.update(name=row["task_name"], done=bool(row.get("is_completed")))
    return {k:v for k,v in e.items() if v is not None}

# A bounded pool limits concurrent HTTP requests when the SQL migration is not yet installed.
_snapshot_pool = ThreadPoolExecutor(max_workers=4, thread_name_prefix="bimi-snapshot")
logger = logging.getLogger(__name__)

def read_snapshot(day: Date):
    started = perf_counter()
    try:
        result = household_db().rpc("bimi_household_snapshot", {"p_day": day.isoformat()}).execute().data
        if not isinstance(result, dict):
            raise HTTPException(502, "Invalid household snapshot.")
        logger.info("household snapshot rpc in %.0fms", (perf_counter()-started)*1000)
        return result
    except APIError as exc:
        # Only missing function may use legacy fallback. Authentication and
        # database errors must propagate, never turn into empty records.
        if exc.code not in ("PGRST202", "42883"):
            raise
    requests = {**{kind: (table, "id", {}) for kind, table in TABLES.items()},
                "settings": ("bimi_settings","id",{}),
                "plants": ("bimi_plants","id",{}),
                "watering": ("bimi_watering","day",{}),
                "moods": ("bimi_moods","user_id",{"day": day.isoformat()})}
    futures = {kind: _snapshot_pool.submit(copy_context().run, rows, table, order, **filters)
               for kind,(table,order,filters) in requests.items()}
    result = {kind: future.result() for kind,future in futures.items()}
    logger.info("household snapshot fallback in %.0fms", (perf_counter()-started)*1000)
    return result

@router.get("/state")
def state(day: Date):
    try:
        raw = read_snapshot(day)
    except APIError as exc:
        # Translate database failures before they reach Starlette's outer 500
        # handler, which may omit CORS headers and look like a network timeout.
        code = str(exc.code)
        logger.warning("household snapshot failed: database code %s", code)
        if code in ("42P01", "42703", "PGRST204", "PGRST205"):
            raise HTTPException(503, "Household database schema is incomplete. Apply the Bimi SQL migrations in Supabase.") from None
        if code == "42501":
            raise HTTPException(503, "The backend cannot read the household database. Check the server Supabase key and RPC permissions.") from None
        raise HTTPException(503, "The household database is temporarily unavailable. Check Supabase and Render logs.") from None
    except RequestError:
        logger.warning("household snapshot: database network request failed")
        raise HTTPException(503, "The backend is online but cannot connect to Supabase. Try again or check the database status.") from None
    data = {kind: [to_entry(kind, row) for row in raw[kind]] for kind in TABLES}
    data["logs"].reverse()
    settings = raw["settings"]
    data["limit"] = float(settings[0]["monthly_limit"]) if settings else 11000
    plants = [{"id": str(p["id"]), "name": p["name"], "room": p["room"], "firstWatering": p["first_watering"], "cycle": p["cycle"], "tone": p["tone"], "light": p["light"], "tip": p["tip"]} for p in raw["plants"]]
    watered = {}
    for w in raw["watering"]:
        watered.setdefault(str(w["plant_id"]), []).append(w["day"])
    moods = {NAMES[m["user_id"]]: {"date": m["day"], "mood": m["mood"], "note": m["note"], "support": m["support"]} for m in raw["moods"] if m["user_id"] in NAMES}
    return {"data": data, "plants": plants, "watered": watered, "moods": moods, "household": household_info()}

class Entry(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    amount: float | None = Field(default=None, ge=0, le=1000000)
    date: Date | None = None
    time: str | None = Field(default=None, pattern=r"^\d{2}:\d{2}$")
    member: Member | None = None
    detail: str = Field(default="", max_length=10000)
    instructions: str = Field(default="", max_length=10000)
    recipe: str | None = None
    mealType: MealType | None = None
    taskId: str | None = None
    done: bool = False

def required(value, message):
    if value is None or value == "":
        raise HTTPException(422, message)
    return value

def payload(kind, e, old=None):
    name = e.name.strip()
    if not name: raise HTTPException(422, "Name is required.")
    day = e.date.isoformat() if e.date else None
    member = USERS.get(e.member)
    if kind == "calendar":
        return {"title": name, "event_date": required(day,"Date required."), "event_time": e.time, "assigned_user_id": member, "event_type": old.get("event_type") if old and old.get("assigned_user_id") == member else ("duty" if member else "event"), "color_code": (old or {}).get("color_code") or "#A855F7"}
    if kind == "finance":
        if not e.amount: raise HTTPException(422, "Positive expense required.")
        return {"description": name, "amount": e.amount, "payer_id": required(member,"Payer required."), "expense_date": required(day,"Date required.")}
    if kind == "shopping": return {"item_name": name, "is_crossed_out": e.done, **({"amount": e.detail or "1 шт"} if not old else {})}
    if kind == "fridge": return {"item_name": name, "expires_on": day}
    if kind == "menu":
        return {"title": name, "meal_date": required(day,"Date required."), "recipe_id": int(e.recipe) if e.recipe and e.recipe.isdigit() else None,
                **({"meal_type": e.mealType} if e.mealType is not None else {})}
    if kind == "recipes":
        previous = (old or {}).get("ingredients") or []
        lookup = {ingredient_name(i).casefold(): i for i in previous}
        ingredients = [lookup.get(n.casefold(), {"name": n, "ingredient_name": n, "amount": "1 шт"}) for n in (x.strip() for x in re.split(r"(?<!\d),|,(?!\d)|[;\n]+", e.detail)) if n]
        return {"title": name, "instructions": e.instructions, "ingredients": ingredients, **({"meal_type": e.mealType} if e.mealType is not None else {})}
    if kind == "points":
        if not e.amount or not e.amount.is_integer(): raise HTTPException(422, "Positive whole points required.")
        return {"title": name, "points": int(e.amount), "instructions": e.instructions, **({"icon": "sparkles"} if not old else {})}
    if kind == "chores": return {"task_name": name, "is_completed": e.done}
    if kind == "logs":
        task_id = required(e.taskId,"A real chore is required.")
        tasks = rows("duty_tasks", id=task_id)
        if not tasks: raise HTTPException(404, "Chore no longer exists.")
        task = tasks[0]
        return {"user_id": required(member,"Profile required."), "task_id": task["id"], "task_title": task["title"], "points": task["points"]}
    raise HTTPException(400, "Unknown entry.")

@router.post("/entries/{kind}")
def create(kind: ListName, entry: Entry):
    household_db().table(TABLES[kind]).insert(payload(kind, entry)).execute()
    return {"ok": True}

class Batch(BaseModel):
    create: list[Entry] = Field(default_factory=list, max_length=100)
    delete: list[int] = Field(default_factory=list, max_length=100)

@router.post("/entries/{kind}/batch")
def batch(kind: ListName, batch: Batch):
    # UI never combines inserts and deletes; reject mixed changes to avoid
    # cross-request partial success. PostgreSQL insert/delete are atomic individually.
    if batch.create and batch.delete:
        raise HTTPException(422, "Send additions and removals separately.")
    if batch.create:
        if kind == "logs":
            raise HTTPException(422, "Log one completed chore at a time.")
        household_db().table(TABLES[kind]).insert([payload(kind, entry) for entry in batch.create]).execute()
    elif batch.delete:
        household_db().table(TABLES[kind]).delete().in_("id", batch.delete).execute()
    return {"ok": True}

@router.put("/entries/{kind}/{id}")
def update(kind: ListName, id: int, entry: Entry):
    if kind == "logs": raise HTTPException(405, "Point logs cannot be edited.")
    old = rows(TABLES[kind], id=id)
    if not old: raise HTTPException(404, "Entry no longer exists.")
    household_db().table(TABLES[kind]).update(payload(kind, entry, old[0])).eq("id", id).execute()
    return {"ok": True}

@router.delete("/entries/{kind}/{id}")
def delete(kind: ListName, id: int):
    household_db().table(TABLES[kind]).delete().eq("id", id).execute()
    return {"ok": True}

class Plant(BaseModel):
    id: UUID
    name: str = Field(min_length=1, max_length=120)
    room: str = Field(max_length=120)
    firstWatering: Date
    cycle: int = Field(ge=1, le=365)
    tone: Literal["sage", "mint", "plum"]
    light: str = Field(max_length=500)
    tip: str = Field(max_length=1000)

@router.put("/plants")
def save_plant(plant: Plant):
    p = plant.model_dump(mode="json")
    p["first_watering"] = p.pop("firstWatering")
    household_db().table("bimi_plants").upsert(p, on_conflict="id").execute()
    return {"ok": True}

class Water(BaseModel):
    plant: UUID
    date: Date
    watered: bool

@router.post("/water")
def water(entry: Water):
    row = {"plant_id": str(entry.plant), "day": entry.date.isoformat()}
    if entry.watered: household_db().table("bimi_watering").upsert(row, on_conflict="plant_id,day").execute()
    else: household_db().table("bimi_watering").delete().eq("plant_id",row["plant_id"]).eq("day",row["day"]).execute()
    return {"ok": True}

class Mood(BaseModel):
    member: Member
    date: Date
    mood: Literal["happy", "loved", "calm", "tired", "sad", "stressed"]
    note: str = Field(max_length=500)
    support: bool

@router.put("/mood")
def mood(entry: Mood):
    row = {"user_id": USERS[entry.member], "day": entry.date.isoformat(), "mood": entry.mood, "note": entry.note, "support": entry.support}
    household_db().table("bimi_moods").upsert(row, on_conflict="user_id,day").execute()
    return {"ok": True}

@router.delete("/mood/{member}/{day}")
def clear_mood(member: Member, day: Date):
    household_db().table("bimi_moods").delete().eq("user_id", USERS[member]).eq("day", day.isoformat()).execute()
    return {"ok": True}

class Limit(BaseModel):
    limit: float = Field(gt=0, le=10000000)

@router.put("/limit")
def limit(entry: Limit):
    household_db().table("bimi_settings").upsert({"id": 1, "monthly_limit": entry.limit}, on_conflict="id").execute()
    return {"ok": True}

@router.post("/store-alert/{member}")
def store_alert(member: Member):
    if _household.get() != "primary":
        raise HTTPException(404, "Not available for this household.")
    from app.routers.notifications import notify_in_store
    return notify_in_store(USERS[member])
