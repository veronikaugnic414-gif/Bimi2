"""Guard against reintroducing unauthenticated legacy Bimi routes."""
import ast
from pathlib import Path
import re
import unittest
from unittest.mock import patch
from app.config import cors_origins

ROOT = Path(__file__).resolve().parents[1]

class SecurityTests(unittest.TestCase):
    def test_every_legacy_router_requires_household_auth(self):
        main = ast.parse((ROOT / "app/main.py").read_text())
        for node in ast.walk(main):
            if not isinstance(node, ast.Call) or not isinstance(node.func, ast.Attribute) or node.func.attr != "include_router":
                continue
            module = node.args[0].value.id
            if module in {"redesign", "gamification"}:
                router_source = (ROOT / f"app/routers/{module}.py").read_text()
                self.assertIn("dependencies=[Depends(authorize_household)]" if module == "redesign" else "dependencies=[Depends(authorize)]", router_source)
            else:
                deps = [kw for kw in node.keywords if kw.arg == "dependencies"]
                self.assertTrue(deps, f"Missing access check on {module}")
                self.assertIn("Depends(redesign.authorize)", ast.unparse(deps[0].value))

    def test_cors_allows_only_known_and_explicit_origins(self):
        with patch.dict("os.environ", {"BIMI_CORS_ORIGINS": ""}):
            origins = cors_origins()
            self.assertIn("https://bimi2.vercel.app", origins)
            self.assertIn("http://localhost:5173", origins)
            self.assertNotIn("*", origins)
        with patch.dict("os.environ", {"BIMI_CORS_ORIGINS": "https://bimi-preview.example.test/"}):
            self.assertIn("https://bimi-preview.example.test", cors_origins())
            self.assertIn("https://bimi2.vercel.app", cors_origins())
        for invalid in ("*", "https://*.vercel.app", "https://example.test/path"):
            with patch.dict("os.environ", {"BIMI_CORS_ORIGINS": invalid}):
                with self.assertRaises(ValueError):
                    cors_origins()

    def test_all_backend_tables_are_in_migration(self):
        sql = (ROOT / "migrations/20261227_security_advisor.sql").read_text()
        tables = set()
        for p in (ROOT / "app/routers").glob("*.py"):
            tables.update(re.findall(r'\.table\(["\']([a-z_]+)["\']\)', p.read_text()))
        for t in tables:
            self.assertIn(f"'{t}'", sql)
        for t in ("duty_logs", "duty_tasks", "budget_settings", "events", "cleaning_checklist", "calendar_events", "cleaning_checklists"):
            self.assertIn(f"'{t}'", sql)
        self.assertIn("ENABLE ROW LEVEL SECURITY", sql)
        self.assertIn("FROM PUBLIC, anon, authenticated", sql)
        self.assertIn("TO service_role", sql)
        self.assertNotIn("DROP TABLE", sql)
        self.assertNotIn("TRUNCATE TABLE", sql)

if __name__ == "__main__":
    unittest.main()

