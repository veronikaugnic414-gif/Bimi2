import importlib
import sys
import types
import unittest
from unittest.mock import patch
from datetime import date
from fastapi import HTTPException
from pydantic import ValidationError

# No production database or credentials required.
fake = types.ModuleType("app.database")
fake.supabase = None
with patch.dict(sys.modules, {"app.database": fake}):
    api = importlib.import_module("app.routers.redesign")
    rewards = importlib.import_module("app.routers.gamification")

class RedesignTests(unittest.TestCase):
    def test_access_fails_closed(self):
        with patch.dict("os.environ", {"BIMI_HOUSEHOLD_KEY": ""}):
            with self.assertRaises(HTTPException) as e:
                api.authorize("anything")
            self.assertEqual(e.exception.status_code, 503)
        with patch.dict("os.environ", {"BIMI_HOUSEHOLD_KEY": "correct"}):
            with self.assertRaises(HTTPException) as e:
                api.authorize("wrong")
            self.assertEqual(e.exception.status_code, 401)
            api.authorize("correct")

    def test_expense_and_fridge_dates(self):
        e = api.Entry(name="Groceries", member="dasha", date=date(2026,12,25), amount=125.50)
        self.assertEqual(api.payload("finance", e)["expense_date"], "2026-12-25")
        self.assertEqual(api.payload("finance", e)["payer_id"], 2)
        self.assertIsNone(api.payload("fridge", api.Entry(name="Milk"))["expires_on"])

    def test_log_uses_actual_task_points(self):
        e = api.Entry(name="Wrong", member="veronika", taskId="9", amount=999)
        with patch.object(api, "rows", return_value=[{"id":9,"title":"Cleaning","points":5}]):
            self.assertEqual(api.payload("logs", e), {"user_id":1,"task_id":9,"task_title":"Cleaning","points":5})

    def test_recipe_keeps_quantities(self):
        old = {"ingredients":[{"name":"Flour","amount":"200 g"}]}
        self.assertEqual(api.payload("recipes", api.Entry(name="Bread",detail="Flour"),old)["ingredients"], old["ingredients"])

    def test_empty_state_no_fake_data(self):
        with patch.object(api, "rows", return_value=[]):
            s = api.state(date(2026,12,25))
            self.assertTrue(all(not v for k,v in s["data"].items() if k != "limit"))
            self.assertEqual(s["plants"], [])
            self.assertEqual(s["moods"], {})
            self.assertEqual(s["watered"], {})

    def test_design_milestones(self):
        empty = rewards.progress([])
        self.assertEqual(len(empty["achievements"]),32)
        self.assertEqual(len(empty["levels"]),12)
        self.assertEqual(empty["unlocked_count"],0)
        self.assertEqual(empty["level"]["name"],"Seed")
        result = rewards.progress([{"points":20,"completed_at":"2026-12-24T12:00:00Z"}] * 3)
        self.assertEqual(result["level"]["name"],"Glow")
        self.assertEqual(result["metrics"]["days"],1)
        self.assertEqual(result["unlocked_count"],3)

    def test_point_validation(self):
        with self.assertRaises(HTTPException):
            api.payload("points",api.Entry(name="Task",amount=1.5))
        with self.assertRaises(ValidationError):
            api.Entry(name="Task",amount=-1)

if __name__ == "__main__": unittest.main()
