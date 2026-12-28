from fastapi import FastAPI, Request, Response, Depends
import os
from time import perf_counter
from fastapi.middleware.cors import CORSMiddleware
from app.scheduler import start_scheduler
from app.config import cors_origins
from app.routers import (
    users,
    finance,
    shopping,
    calendar,
    menu,
    recipes,
    fridge,
    dashboard,
    notifications,
    points,
    gamification,
    redesign
)

app = FastAPI(
    title="Household App API",
    description="API for the Bimi household planner",
    version="1.0.0"
)

# Налаштування CORS (для підключення PWA фронтенду)
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins(),
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "X-Household-Key", "X-Household-Token"],
    max_age=3600,
    expose_headers=["Server-Timing", "X-Bimi-Device-Token"],
)

# Підключаємо всі роутери
app.include_router(users.router, dependencies=[Depends(redesign.authorize)])
app.include_router(finance.router, dependencies=[Depends(redesign.authorize)])
app.include_router(shopping.router, dependencies=[Depends(redesign.authorize)])
app.include_router(calendar.router, dependencies=[Depends(redesign.authorize)])
app.include_router(menu.router, dependencies=[Depends(redesign.authorize)])
app.include_router(recipes.router, dependencies=[Depends(redesign.authorize)])
app.include_router(fridge.router, dependencies=[Depends(redesign.authorize)])
app.include_router(dashboard.router, dependencies=[Depends(redesign.authorize)])
app.include_router(notifications.router, dependencies=[Depends(redesign.authorize)])
app.include_router(points.router, dependencies=[Depends(redesign.authorize)])
app.include_router(gamification.router)
app.include_router(redesign.router)

@app.on_event("startup")
def startup_event():
    if os.getenv('BIMI_ENABLE_LEGACY_SCHEDULER', '1') == '1':
        start_scheduler()

@app.get("/")
def root():
    return {"status": "ok", "message": "Household API працює бездоганно!"}

@app.middleware("http")
async def private_api_timing(request: Request, call_next):
    started = perf_counter()
    response = await call_next(request)
    if request.url.path not in ("/", "/healthz", "/docs", "/redoc", "/openapi.json"):
        response.headers["Cache-Control"] = "private, no-store"
        response.headers["Server-Timing"] = f"app;dur={(perf_counter()-started)*1000:.1f}"
    # A successful authenticated state request doubles as device registration.
    # No additional database call or separate login round-trip.
    if request.method == "GET" and request.url.path in ("/v2/state", "/v2/session") and response.status_code == 200:
        raw_key = request.headers.get("X-Household-Key", "")
        if raw_key:
            token = redesign.issue_device_token(raw_key)
            if token:
                response.headers["X-Bimi-Device-Token"] = token
    return response

@app.get("/healthz", include_in_schema=False)
def healthz(response: Response):
    # No database call. Opening Bimi can wake the server before sign-in.
    response.headers["Cache-Control"] = "no-store"
    return {"status": "ok"}

