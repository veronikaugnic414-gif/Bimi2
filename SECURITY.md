# Security policy

Bimi is a small, private household tool with a public source repository. The current two profiles share an access credential; they are not separate user accounts.

If you find a vulnerability, contact the repository owner privately. Do not open a public issue containing private household data, passwords, device tokens, Supabase secrets or exploit details. Share only the minimum information needed to reproduce the problem. If a secret has been exposed, rotate it in the relevant provider and review access logs; deleting a commit alone does not revoke the secret.

For deployment, database access controls and the RLS migration checklist, see [backend/SECURITY.md](backend/SECURITY.md). The source code tests verify access controls, but an operator must separately validate live policies, API configuration and third-party services.
