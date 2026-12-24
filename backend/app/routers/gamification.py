"""Automatic achievements and levels derived from recorded household activity."""
from fastapi import APIRouter, HTTPException
from app.database import supabase
from datetime import datetime, timezone

router = APIRouter(prefix="/gamification", tags=["Achievements & Levels"])

# Art keys correspond to illustrated assets in frontend/illustrations.
ACHIEVEMENTS = [
    {"id": "first_step", "title": "Перший крок", "description": "Виконай першу справу", "target": 1, "metric": "tasks", "art": "first-step"},
    {"id": "getting_started", "title": "На хвилі", "description": "Виконай 5 справ", "target": 5, "metric": "tasks", "art": "getting-started"},
    {"id": "home_helper", "title": "Домашній помічник", "description": "Виконай 10 справ", "target": 10, "metric": "tasks", "art": "home-helper"},
    {"id": "steady_hands", "title": "Майстер порядку", "description": "Виконай 25 справ", "target": 25, "metric": "tasks", "art": "steady-hands"},
    {"id": "super_star", "title": "Суперзірка", "description": "Виконай 50 справ", "target": 50, "metric": "tasks", "art": "super-star"},
    {"id": "century", "title": "Легенда дому", "description": "Виконай 100 справ", "target": 100, "metric": "tasks", "art": "century"},
    {"id": "first_points", "title": "Іскра", "description": "Збери 100 поінтів", "target": 100, "metric": "points", "art": "first-points"},
    {"id": "point_collector", "title": "Колекціонер", "description": "Збери 500 поінтів", "target": 500, "metric": "points", "art": "point-collector"},
    {"id": "point_champion", "title": "Чемпіон", "description": "Збери 1000 поінтів", "target": 1000, "metric": "points", "art": "point-champion"},
]
LEVELS = [
    {"id": 1, "name": "Новачок", "min_points": 0, "art": "level-seed"},
    {"id": 2, "name": "Дослідник", "min_points": 100, "art": "level-explorer"},
    {"id": 3, "name": "Помічник", "min_points": 250, "art": "level-helper"},
    {"id": 4, "name": "Майстер затишку", "min_points": 500, "art": "level-master"},
    {"id": 5, "name": "Зірка дому", "min_points": 1000, "art": "level-star"},
    {"id": 6, "name": "Легенда Bimi", "min_points": 2000, "art": "level-legend"},
]

@router.get("/progress/{user_id}")
def get_progress(user_id: int):
    if user_id not in (1, 2):
        raise HTTPException(status_code=422, detail="Невідомий користувач")
    response = supabase.table("duty_logs").select("id, user_id, points, completed_at").eq("user_id", user_id).execute()
    logs = response.data or []
    total_points = sum(int(log.get("points") or 0) for log in logs)
    tasks_done = len(logs)
    metrics = {"tasks": tasks_done, "points": total_points}
    badges = []
    for badge in ACHIEVEMENTS:
        progress = max(0, metrics[badge["metric"]])
        badges.append({**badge, "progress": min(progress, badge["target"]), "unlocked": progress >= badge["target"]})
    level = LEVELS[0]
    for candidate in LEVELS:
        if total_points >= candidate["min_points"]:
            level = candidate
    next_level = next((entry for entry in LEVELS if entry["min_points"] > total_points), None)
    return {
        "user_id": user_id,
        "total_points": total_points,
        "tasks_done": tasks_done,
        "achievements": badges,
        "unlocked_count": sum(b["unlocked"] for b in badges),
        "level": level,
        "next_level": next_level,
        "levels": [{**entry, "unlocked": total_points >= entry["min_points"]} for entry in LEVELS],
        "level_progress": (
            min(100, max(0, round(100 * (total_points - level["min_points"]) /
                (next_level["min_points"] - level["min_points"]))))
            if next_level else 100
        ),
    }
