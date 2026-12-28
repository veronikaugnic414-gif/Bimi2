import importlib
import sys
import types
import unittest
from unittest.mock import patch, Mock
from datetime import date
from fastapi import HTTPException
from pydantic import ValidationError

# No production database or credentials required. When tests run without
# installed Supabase client, substitute only its exception type.
try:
    import postgrest.exceptions
except ImportError:
    package = types.ModuleType("postgrest")
    errors = types.ModuleType("postgrest.exceptions")
    class APIError(Exception):
        def __init__(self, data):
            self.code = data.get("code")
            super().__init__(data.get("message"))
    errors.APIError = APIError
    package.exceptions = errors
    sys.modules["postgrest"] = package
    sys.modules["postgrest.exceptions"] = errors

fake = types.ModuleType("app.database")
fake.supabase = None
with patch.dict(sys.modules, {"app.database": fake}):
    api = importlib.import_module("app.routers.redesign")
    rewards = importlib.import_module("app.routers.gamification")

class RedesignTests(unittest.TestCase):
    def test_meal_types_persist_and_round_trip_for_both_lists(self):
        for kind in ("recipes", "menu"):
            for meal_type in ("breakfast", "lunch", "dinner", "snack"):
                entry = api.Entry(name="Meal", date="2026-12-28", mealType=meal_type)
                row = api.payload(kind, entry)
                self.assertEqual(row["meal_type"], meal_type)
                row["id"] = 123
                self.assertEqual(api.to_entry(kind, row)["mealType"], meal_type)
    def test_old_uncategorized_recipes_do_not_overwrite_category(self):
        entry = api.Entry(name="Old recipe", detail="Flour")
        self.assertNotIn("meal_type", api.payload("recipes", entry, {"meal_type":"breakfast"}))
        self.assertNotIn("mealType", api.to_entry("recipes", {"id":1,"title":"Old"}))
    def test_invalid_meal_type_rejected(self):
        with self.assertRaises(ValidationError):
            api.Entry(name="Meal", mealType="invalid")
    def test_decimal_ingredient_name_not_split(self):
        entry = api.Entry(name="Soup", detail="2,5 г солі, томати")
        self.assertEqual([item["name"] for item in api.payload("recipes",entry)["ingredients"]],["2,5 г солі","томати"])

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

    def test_remembered_device_credential(self):
        with patch.dict("os.environ", {"BIMI_HOUSEHOLD_KEY": "correct", "SUPABASE_KEY": "server-only-test-secret", "BIMI_DEVICE_SIGNING_SECRET": ""}):
            self.assertIsNone(api.issue_device_token("wrong"))
            token = api.issue_device_token("correct")
            self.assertTrue(token)
            self.assertNotIn("correct", token)
            api.authorize(x_household_token=token)
            with self.assertRaises(HTTPException):
                api.authorize(x_household_token=token + "x")
            with patch.object(api, "time", return_value=api.time() + api.DEVICE_LIFETIME + 1):
                with self.assertRaises(HTTPException):
                    api.authorize(x_household_token=token)
            with patch.dict("os.environ", {"BIMI_HOUSEHOLD_KEY": "rotated"}):
                with self.assertRaises(HTTPException):
                    api.authorize(x_household_token=token)
            with patch.dict("os.environ", {"SUPABASE_KEY": "rotated-service-secret"}):
                with self.assertRaises(HTTPException):
                    api.authorize(x_household_token=token)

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
        with patch.object(api, "read_snapshot", return_value={k: [] for k in (*api.TABLES,"settings","plants","watering","moods")}):
            s = api.state(date(2026,12,25))
            self.assertTrue(all(not v for k,v in s["data"].items() if k != "limit"))
            self.assertEqual(s["plants"], [])
            self.assertEqual(s["moods"], {})
            self.assertEqual(s["watered"], {})

    def test_fast_snapshot_one_request(self):
        raw = {k: [] for k in (*api.TABLES, "settings","plants","watering","moods")}
        raw["shopping"] = [{"id":4,"item_name":"Milk","is_crossed_out":False}]
        db = Mock()
        db.rpc.return_value.execute.return_value.data = raw
        with patch.object(api,"supabase",db), patch.object(api,"rows") as slow:
            result = api.state(date(2026,12,25))
        db.rpc.assert_called_once_with("bimi_household_snapshot", {"p_day":"2026-12-25"})
        slow.assert_not_called()
        self.assertEqual(result["data"]["shopping"][0]["name"],"Milk")

    def test_missing_rpc_fallback(self):
        db = Mock()
        db.rpc.return_value.execute.side_effect = api.APIError({"code":"PGRST202","message":"missing"})
        with patch.object(api,"supabase",db), patch.object(api,"rows",return_value=[]) as queries:
            result = api.state(date(2026,12,25))
        self.assertEqual(queries.call_count,13)
        queries.assert_any_call("bimi_moods","user_id",day="2026-12-25")
        self.assertEqual(result["moods"],{})

    def test_db_permission_error_not_hidden(self):
        db = Mock()
        db.rpc.return_value.execute.side_effect = api.APIError({"code":"42501","message":"permission denied"})
        with patch.object(api,"supabase",db), patch.object(api,"rows") as slow:
            with self.assertRaises(HTTPException) as error:
                api.state(date(2026,12,25))
            self.assertEqual(error.exception.status_code,503)
            self.assertIn('Supabase key', error.exception.detail)
        slow.assert_not_called()

    def test_database_schema_failure_is_explicit(self):
        with patch.object(api,"read_snapshot",side_effect=api.APIError({"code":"42P01","message":"missing table"})):
            with self.assertRaises(HTTPException) as error:
                api.state(date(2026,12,25))
        self.assertEqual(error.exception.status_code,503)
        self.assertIn("SQL migrations", error.exception.detail)

    def test_batch_insert_single_request(self):
        db = Mock()
        with patch.object(api,"supabase",db):
            api.batch("shopping",api.Batch(create=[api.Entry(name="Milk"),api.Entry(name="Bread")]))
        db.table.assert_called_once_with("shopping_list")
        self.assertEqual(len(db.table.return_value.insert.call_args.args[0]),2)

    def test_batch_delete_single_request(self):
        db = Mock()
        with patch.object(api,"supabase",db):
            api.batch("shopping",api.Batch(delete=[1,2,3]))
        db.table.return_value.delete.return_value.in_.assert_called_once_with("id",[1,2,3])

    def test_mood_clear(self):
        db = Mock()
        with patch.object(api,"supabase",db):
            api.clear_mood("dasha",date(2026,12,25))
        db.table.assert_called_once_with("bimi_moods")
        db.table.return_value.delete.return_value.eq.assert_called_once_with("user_id",2)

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
