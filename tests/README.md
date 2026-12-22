# Test setup

The ordinary Vitest suite runs only tests under `tests/unit`, `tests/api`, and
`tests/components`. It uses Node by default; component tests can opt into jsdom
with Vitest's `@vitest-environment jsdom` file directive. `envDir: false`
disables Vite environment-file loading, and the ordinary setup clears database
connection variables so unit and mocked API tests cannot fall through to an
application database.

API handler tests should call the exported route handlers directly and mock
NextAuth/session helpers, the Prisma module, and Supabase Storage boundaries.
Component tests should mock Next-specific navigation and rendering modules such
as `next/navigation`, `next/link`, or `next/image` when the component uses them.
Vitest does not run the Next.js App Router runtime; asynchronous Server
Components and actual navigation behavior require a separate end-to-end
approach.

Database integration tests are isolated under `tests/integration` and use the
separate Vitest configuration. They must obtain database access only from an
explicit disposable Testcontainers PostgreSQL instance; they must never fall
back to `DATABASE_URL` or `DIRECT_URL`. The integration setup clears inherited
database URLs; a future container-backed test must explicitly set the Prisma
connection URL from its own disposable container before importing application
database modules. The integration runtime check accepts only a local Docker
endpoint and does not start a container itself.
