# Contributing to Bimi

Keep `main` deployable. Create a separate branch for each change and open a pull request after testing.

1. Read the [project README](README.md) and relevant [security notes](backend/SECURITY.md).
2. Work against a separate development database. Never insert example data into the live household.
3. Preserve the visual identity, responsive layout, keyboard accessibility, reduced-motion behavior and private data handling.
4. Add regression tests for behavior that changes. Run frontend type checking, tests and production build; run backend tests for API changes.
5. For database changes, submit a reviewed, non-destructive migration and describe backup, deployment order and rollback requirements.
6. Include screenshots only when they contain no private household details or credentials.

Please do not commit generated build output, dependency directories, local environment files or access credentials.
