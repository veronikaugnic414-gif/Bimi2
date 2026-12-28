"""Exercise actual ASGI dependencies, including concurrent request isolation."""
import importlib
import sys
import types
import unittest
from unittest.mock import patch, Mock
from concurrent.futures import ThreadPoolExecutor
from fastapi import FastAPI
from fastapi.testclient import TestClient

from test_redesign import api
from test_notifications import notifications

ENV = {"BIMI_HOUSEHOLD_KEY": "primary-test-code",
       "BIMI_GUEST_HOUSEHOLD_KEY": "guest-test-code-with-24-characters",
       "SUPABASE_KEY": "test-signing-secret", "BIMI_GUEST_MEMBER_1":"Кіра",
       "BIMI_GUEST_MEMBER_2":"Хлопець Кіри"}

class HouseholdTests(unittest.TestCase):
    def setUp(self):
        self.env = patch.dict("os.environ", ENV)
        self.env.start()
        self.addCleanup(self.env.stop)
        self.app = FastAPI()
        self.app.include_router(api.router)
        from fastapi import Depends
        self.app.include_router(notifications.router, dependencies=[Depends(api.authorize)])
        self.client = TestClient(self.app)
        self.primary = Mock()
        self.guest = Mock()
        self.primary.schema.return_value = self.guest
        for db, name in [(self.primary,"Primary milk"),(self.guest,"Guest eggs")]:
            raw = {k: [] for k in (*api.TABLES,"settings","plants","watering","moods")}
            raw["shopping"] = [{"id":1,"item_name":name}]
            db.rpc.return_value.execute.return_value.data = raw
            db.table.return_value.select.return_value.eq.return_value.order.return_value.range.return_value.execute.return_value.data = [
                {"id":1, "item_name": name, "is_crossed_out":False}
            ]
        scope = patch.object(api,"supabase",self.primary)
        scope.start()
        self.addCleanup(scope.stop)
    def headers(self, home):
        return {"X-Household-Key": ENV["BIMI_HOUSEHOLD_KEY" if home == "primary" else "BIMI_GUEST_HOUSEHOLD_KEY"]}
    def test_session_names_and_token_isolation(self):
        for home in ["primary","guest"]:
            h = self.headers(home)
            token = api.issue_device_token(h["X-Household-Key"])
            self.assertEqual(self.client.get("/v2/session",headers={"X-Household-Token":token}).json()["id"],home)
            self.assertEqual(self.client.get("/v2/session",headers=h).json()["telegram"],home=="primary")
        self.assertEqual(self.client.get("/v2/session",headers=self.headers("guest")).json()["names"],["Кіра","Хлопець Кіри"])
        self.assertEqual(self.client.get("/v2/session").status_code,401)
    def test_concurrent_snapshots_use_distinct_schemas(self):
        def check(home):
            result = self.client.get("/v2/state?day=2026-12-28",headers=self.headers(home))
            self.assertEqual(result.status_code,200)
            self.assertEqual(result.json()["household"]["id"], home)
            self.assertEqual(result.json()["data"]["shopping"][0]["name"],"Primary milk" if home=="primary" else "Guest eggs")
        with ThreadPoolExecutor(max_workers=8) as pool:
            list(pool.map(check, ["primary","guest"]*10))
    def test_guest_writes_never_touch_public(self):
        h = self.headers("guest")
        self.assertEqual(self.client.post("/v2/entries/shopping",headers=h,json={"name":"Eggs"}).status_code,200)
        self.assertEqual(self.client.put("/v2/entries/shopping/1",headers=h,json={"name":"Eggs 2"}).status_code,200)
        self.assertEqual(self.client.delete("/v2/entries/shopping/1",headers=h).status_code,200)
        self.assertEqual(self.client.post("/v2/entries/shopping/batch",headers=h,json={"delete":[1]}).status_code,200)
        self.assertEqual(self.client.put("/v2/limit",headers=h,json={"limit":2000}).status_code,200)
        self.primary.table.assert_not_called()
        self.guest.table.assert_any_call("shopping_list")
        self.guest.table.assert_any_call("bimi_settings")
    def test_guest_fallback_remains_scoped(self):
        self.guest.rpc.return_value.execute.side_effect = api.APIError({"code":"PGRST202","message":"missing RPC"})
        self.guest.table.return_value.select.return_value.order.return_value.range.return_value.execute.return_value.data=[]
        self.guest.table.return_value.select.return_value.eq.return_value.order.return_value.range.return_value.execute.return_value.data=[]
        result = self.client.get("/v2/state?day=2026-12-28",headers=self.headers("guest"))
        self.assertEqual(result.status_code,200)
        self.primary.table.assert_not_called()
        self.assertEqual(self.guest.table.call_count,13)
    def test_guest_cannot_call_telegram_or_legacy_routes(self):
        with patch.object(notifications,"notify_in_store") as send:
            h=self.headers("guest")
            self.assertEqual(self.client.post("/v2/store-alert/veronika",headers=h).status_code,404)
            self.assertEqual(self.client.post("/notifications/store-alert/1",headers=h).status_code,401)
            send.assert_not_called()
    def test_duplicate_or_short_guest_code_is_disabled(self):
        for key in ("short",ENV["BIMI_HOUSEHOLD_KEY"]):
            with patch.dict("os.environ",{"BIMI_GUEST_HOUSEHOLD_KEY":key}):
                self.assertNotIn("guest",api.configured_households())
