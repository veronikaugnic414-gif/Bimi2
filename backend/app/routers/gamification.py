"""The original Make design's milestones, computed from actual completed chores."""
from datetime import date, timedelta
from fastapi import APIRouter, Depends, HTTPException
from app.routers.redesign import authorize, rows, local_day

router = APIRouter(prefix="/gamification", tags=["Achievements & Levels"], dependencies=[Depends(authorize)])
TRACKS = {
    "chores": [(1,"First Spark"),(3,"Helping Hand"),(5,"Little Wins"),(10,"On a Roll"),(20,"Go-To Helper"),(35,"House Rhythm"),(50,"Steady Hands"),(75,"Make It Shine"),(100,"Chore Century"),(150,"Home MVP")],
    "points": [(50,"Glowing Home"),(100,"House Hero"),(150,"In Full Bloom"),(225,"Golden Glow"),(300,"Triple Hundred"),(400,"Bright Side"),(525,"Past Halfway"),(650,"Home Aurora"),(800,"Almost Legendary"),(1000,"The Big 1,000")],
    "days": [(2,"Back Again"),(5,"Showing Up"),(10,"Small Steps"),(20,"Good Habit"),(40,"Everyday Hero"),(60,"Quiet Momentum"),(90,"Part of the Routine")],
    "weeks": [(2,"Week by Week"),(4,"Four in the Books"),(8,"Finding Your Pace"),(16,"Keeping It Going"),(24,"Home Season")],
}
LEVELS = [(0,"Seed"),(15,"Spark"),(50,"Glow"),(100,"Sunbeam"),(150,"Bloom"),(225,"Golden Hour"),(300,"Daybreak"),(400,"Evergreen"),(525,"Radiance"),(650,"Aurora"),(800,"North Star"),(1000,"Home Legend")]

def progress(logs):
    points = sum(int(row.get("points") or 0) for row in logs)
    days = {date.fromisoformat(local_day(row["completed_at"])) for row in logs if row.get("completed_at")}
    weeks = {day - timedelta(days=day.weekday()) for day in days}
    metrics = {"chores": len(logs), "points": points, "days": len(days), "weeks": len(weeks)}
    badges = [{"id": f"{metric}-{target}", "title": title, "target": target, "metric": metric,
               "progress": min(metrics[metric], target), "unlocked": metrics[metric] >= target}
              for metric, items in TRACKS.items() for target,title in items]
    levels = [{"id": i+1, "name": name, "min_points": minimum, "unlocked": points >= minimum} for i,(minimum,name) in enumerate(LEVELS)]
    level = next((item for item in reversed(levels) if item["unlocked"]), levels[0])
    following = next((item for item in levels if not item["unlocked"]), None)
    pct = 100 if following is None else round(100*(points-level["min_points"])/(following["min_points"]-level["min_points"]))
    return {"total_points": points, "tasks_done": len(logs), "metrics": metrics, "achievements": badges,
            "unlocked_count": sum(b["unlocked"] for b in badges), "level": level, "next_level": following,
            "levels": levels, "level_progress": max(0,min(100,pct))}

@router.get("/progress/{user_id}")
def get_progress(user_id: int):
    if user_id not in (1,2):
        raise HTTPException(422,"Unknown profile.")
    return {"user_id": user_id, **progress(rows("duty_logs", user_id=user_id))}
