"""Guard against reintroducing unauthenticated legacy Bimi routes."""
import ast
from pathlib import Path
import re
import unittest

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
                self.assertIn("dependencies=[Depends(authorize)]", router_source)
            else:
                deps = [kw for kw in node.keywords if kw.arg == "dependencies"]
                self.assertTrue(deps, f"Missing access check on {module}")
                self.assertIn("Depends(redesign.authorize)", ast.unparse(deps[0].value))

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
