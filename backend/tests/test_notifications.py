import importlib
import json
import sys
import types
import unittest
from unittest.mock import patch, Mock
from fastapi import HTTPException

fake = types.ModuleType("app.database")
fake.supabase = None
with patch.dict(sys.modules, {"app.database": fake}):
    notifications = importlib.import_module("app.routers.notifications")

class StoreNotificationTests(unittest.TestCase):
    def test_store_alert_sends_current_shopping_list_and_escapes_html(self):
        db = Mock()
        db.table.return_value.select.return_value.eq.return_value.execute.return_value.data = [
            {"item_name": "Milk <&>", "amount": "2"}
        ]
        response = Mock()
        response.__enter__ = Mock(return_value=response)
        response.__exit__ = Mock(return_value=False)
        response.read.return_value = b'{"ok": true}'
        with patch.dict("os.environ", {"TELEGRAM_BOT_TOKEN":"test-token","TELEGRAM_CHAT_ID":"42"}), patch.object(notifications,"supabase",db), patch.object(notifications.urllib.request,"urlopen",return_value=response) as send:
            self.assertEqual(notifications.notify_in_store(2), {"status":"ok"})
            data=json.loads(send.call_args.args[0].data)
            self.assertIn("Даша",data["text"])
            self.assertIn("Milk &lt;&amp;&gt;",data["text"])
            self.assertEqual(data["chat_id"],"42")
            db.table.return_value.select.return_value.eq.assert_called_once_with("is_crossed_out",False)
    def test_requires_configuration_and_known_member(self):
        with patch.dict("os.environ", {"TELEGRAM_BOT_TOKEN":"","TELEGRAM_CHAT_ID":""}):
            with self.assertRaises(HTTPException) as e: notifications.notify_in_store(1)
            self.assertEqual(e.exception.status_code,503)
        with self.assertRaises(HTTPException) as e: notifications.notify_in_store(99)
        self.assertEqual(e.exception.status_code,404)
    def test_failure_does_not_expose_secret(self):
        db=Mock()
        db.table.return_value.select.return_value.eq.return_value.execute.return_value.data=[]
        with patch.dict("os.environ", {"TELEGRAM_BOT_TOKEN":"secret-token","TELEGRAM_CHAT_ID":"42"}), patch.object(notifications,"supabase",db), patch.object(notifications.urllib.request,"urlopen",side_effect=RuntimeError("secret-token")):
            with self.assertRaises(HTTPException) as e: notifications.notify_in_store(1)
            self.assertEqual(e.exception.status_code,502)
            self.assertNotIn("secret-token",e.exception.detail)
