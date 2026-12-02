# Restosys

Table-service restaurant app with a Next.js customer experience and an Express/Prisma API.

## Stack

- Frontend: Next.js 14, TypeScript, Tailwind CSS, Redux Toolkit, Framer Motion, React Three Fiber
- Backend: Express 4, TypeScript, Prisma 5, PostgreSQL, Redis, Socket.IO
- Auth: JWT in an HttpOnly cookie

## Layout

- `src/` — Next.js app
- `apps/api/` — Express API, Prisma schema, migrations, and seed

## Local setup

From `apps/api`:

```bash
npm install
Copy-Item .env.example .env
npm run prisma:generate
```

From the repository root:

```bash
docker compose up -d postgres redis
```

From `apps/api`:

```bash
npm run prisma:migrate
npm run prisma:seed
npm run dev
```

The API listens on `http://localhost:3001`. Start the frontend from the repository root with:

```bash
npm install
npm run dev
```

The frontend listens on `http://localhost:3000`.

## Seed accounts

All seeded accounts use password `Password123!`:

- `customer@example.com`
- `waiter@example.com`
- `chef@example.com`
