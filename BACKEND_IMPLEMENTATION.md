# Backend implementation documentation — Node.js + TypeScript (Express), Phases 1-6

No code is implemented in the repo. This document is the implementation guide. Create the files at the shown paths in order.

## Command conventions

- `ROOT` means the repository root: `resturantFunSystem/`.
- `API` means `ROOT/apps/api/`.
- Run every `npm`, `npx`, `prisma`, and `jest` backend command from `API`.
- Run `docker compose` commands from `ROOT`.
- Create `.github/`, `docker-compose.yml`, and root `.dockerignore` from `ROOT`.
- The root `package.json` belongs to the frontend. Never run backend scripts from `ROOT`.
- Check your prompt: `MINGW64 ...$` means Git Bash; `PS ...>` means PowerShell.
- Git Bash/macOS/Linux uses `cp`, `mkdir -p`, and `rm -rf`. PowerShell uses `Copy-Item`, `New-Item`, and `Remove-Item`. npm, npx, prisma, and docker commands are the same in both shells.

## Version rule

Do not install latest versions with commands like `npm install express prisma zod`. This guide targets these exact major versions:

- Express 4, not Express 5
- Prisma 5, not Prisma 7 or 8
- Zod 3, not Zod 4
- ESLint 8, not ESLint 9 or 10
- TypeScript 5, not TypeScript 6

Use the exact `apps/api/package.json` block in Phase 1, then run `npm install`. Verify installed versions with:

```bash
npm ls express prisma @prisma/client zod eslint typescript
```

If `npx` runs a different major than this guide expects, run `npm install` first and use `npx --no-install <tool>` so npm fails instead of silently downloading the latest version. Example:

```bash
npx --no-install prisma --version
```

## Command reference

| Command | Run from | Use when | What it does |
| --- | --- | --- | --- |
| `npm install` | `API` | First setup or after changing `package.json` | Installs backend dependencies and creates `package-lock.json`. |
| `npm ci` | `API` | Only after `apps/api/package-lock.json` exists | Installs exact locked versions. Never run it before `apps/api/package.json` exists, or npm will walk up to the frontend root package. |
| `cp .env.example .env` or `Copy-Item .env.example .env` | `API` | First setup | Creates your local environment file. Use `cp` in Git Bash/macOS/Linux and `Copy-Item` in PowerShell. |
| `docker compose up -d postgres redis` | `ROOT` | Before migrations, seed, or dev server | Starts PostgreSQL and Redis in the background. |
| `docker compose ps` | `ROOT` | To verify infrastructure | Shows container status. |
| `docker compose down` | `ROOT` | When finished | Stops PostgreSQL and Redis. |
| `npm run prisma:generate` | `API` | After installing, after schema edits | Generates the typed Prisma Client. |
| `npm run prisma:migrate` | `API` | During development after schema edits | Creates and applies a development migration. |
| `npm run prisma:deploy` | `API` | In production or CI | Applies saved migrations without prompting. |
| `npm run prisma:seed` | `API` | After the first migration | Seeds users, tables, QR sessions, and menu items. |
| `npm run dev` | `API` | Daily development | Starts the API with reload on port `3001`. |
| `npm run lint` | `API` | Before every commit | Checks TypeScript files with ESLint. |
| `npx tsc --noEmit` | `API` | Before every commit | Typechecks without producing build output. |
| `npm test` | `API` | After domain/service changes | Runs Jest tests serially. |
| `npm run build` | `API` | Before deployment | Compiles TypeScript into `dist/`. |
| `npm start` | `API` | After `npm run build` | Runs the compiled server from `dist/`. |
| `docker build -f apps/api/Dockerfile -t restaurant-fun-api:ci .` | `ROOT` | CI/deployment check | Builds the backend Docker image. |

Important: npm uses the nearest `package.json` above the current folder. If `apps/api/package.json` does not exist, running `npm ci` from `apps/api` uses the frontend root `package.json` and may modify `ROOT/node_modules`. Create the Phase 1 files first, then run `npm install` inside `API`.

## Current implementation audit

Checked on 2026-11-30. This is the actual state of the repository right now.

| Item | Status | What to do |
| --- | --- | --- |
| Frontend root build | OK | `npm run build` from `ROOT` passed. The earlier failed `npm ci` did not break the frontend. |
| `apps/api/package.json` | OK | Matches the Phase 1 block. Do not recreate it. |
| `apps/api/package-lock.json` | OK | Created by `npm install`. Use `npm ci` only after this exists. |
| `apps/api/node_modules` | OK | Dependencies are installed. |
| `apps/api/tsconfig.json` | OK | Matches the Phase 1 block. |
| `apps/api/.eslintrc.cjs` | OK | Matches the Phase 1 block. |
| `apps/api/jest.config.cjs` | OK | Matches the Phase 1 block. |
| `apps/api/.dockerignore` | OK | Matches the Phase 1 block. |
| root `.dockerignore` | OK | Matches the Phase 1 block. |
| `apps/api/.env.example` | EMPTY | Paste the exact Phase 1 `.env.example` block into it. |
| `apps/api/.env` | EMPTY | After fixing `.env.example`, run `cp .env.example .env`. |
| `apps/api/prisma/schema.prisma` | EMPTY | Paste the exact Phase 1 schema block. `prisma validate` reporting valid on an empty schema is not sufficient; migrations will fail until this is filled. |
| `apps/api/prisma/seed.ts` | EMPTY | Paste the exact Phase 1 seed block. |
| `apps/api/src/games/content.ts` | EMPTY | Paste the exact Phase 1 content block. |
| `apps/api/Dockerfile` | WRONG | Replace it with the Phase 1 Dockerfile block. Current typos include `.apps/api`, `aps/api`, and `app/apps`; it also misses the Prisma copy. |
| root `docker-compose.yml` | MISSING | Create it at `ROOT` from the Phase 1 block. This is why Docker says “no configuration file provided”. |
| `apps/api/prisma/migrations` | MISSING | Expected. It is created by `npm run prisma:migrate` after the schema exists. |
| `.github/workflows/ci.yml` | MISSING | Expected until Phase 6. |
| `apps/api/dist` | MISSING | Expected until `npm run build`. |
| `npm run lint` in `API` | FAILS NOW | It fails only because `test/**/*.ts` has no test files yet. This is expected until Phase 6; do not add fake tests just to silence it. |
| `npx tsc --noEmit` in `API` | PASSES NOW | Empty files do not prove correctness; finish Phase 1 content first. |

Do not continue to Phase 2 until the EMPTY, WRONG, and MISSING items are fixed.

## Phase 1 — Project Skeleton (Clear Steps)

Use this section in order. Each step says exactly where to run the command. If your terminal is already in that directory, do not run `cd` again. Create each file from this document before running the command that needs it.

### Step 0 — confirm your shell and directory

Your prompt shows `MINGW64`, so use the Git Bash commands in this section. PowerShell equivalents are in the phase sections.

Workdir: `ROOT`

```bash
cd /d/resturantFunSystem
pwd
```

Expected path ends with `/d/resturantFunSystem`.

Workdir: `API`

```bash
cd /d/resturantFunSystem/apps/api
pwd
```

Expected path ends with `/d/resturantFunSystem/apps/api`.

### Step 1 — create folders

Workdir: `ROOT`

```bash
cd /d/resturantFunSystem
mkdir -p .github/workflows apps/api/prisma apps/api/src/config apps/api/src/domain apps/api/src/games apps/api/src/lib apps/api/src/middleware apps/api/src/queues apps/api/src/routes apps/api/src/services apps/api/src/types apps/api/test
```

Do not create backend files inside `src/app/`. `src/app/` is the Next.js frontend.

### Step 2 — create Phase 1 files in exact order

For every task below: open the named path, paste the complete code block from the matching `#### path` section later in Phase 1, save the file, then run the shown verify command. An empty file is not acceptable. Do not paste the Markdown fence lines such as ` ```prisma ` or ` ```ts ` into the real file; those lines are only for this document.

#### 2.1 Create `apps/api/package.json`

Write: the full JSON block under `#### apps/api/package.json` below.

Verify from `API`:

```bash
cat package.json
```

#### 2.2 Create `apps/api/tsconfig.json`

Write: the full JSON block under `#### apps/api/tsconfig.json` below.

Verify from `API`:

```bash
cat tsconfig.json
```

#### 2.3 Create `apps/api/.eslintrc.cjs`

Write: the full JS block under `#### apps/api/.eslintrc.cjs` below.

Verify from `API`:

```bash
cat .eslintrc.cjs
```

#### 2.4 Create `apps/api/jest.config.cjs`

Write: the full JS block under `#### apps/api/jest.config.cjs` below.

Verify from `API`:

```bash
cat jest.config.cjs
```

#### 2.5 Create `apps/api/.env.example`

Write: the full dotenv block under `#### apps/api/.env.example` below. It must contain `NODE_ENV`, `PORT`, `DATABASE_URL`, `REDIS_URL`, both JWT secrets, TTLs, `WEB_URL`, `CORS_ORIGIN`, `COOKIE_SAMESITE`, and `COOKIE_SECURE`.

Verify from `API`:

```bash
cat .env.example
```

#### 2.6 Create `apps/api/.dockerignore`

Write: the full text block under `#### apps/api/.dockerignore` below.

Verify from `API`:

```bash
cat .dockerignore
```

#### 2.7 Create root `.dockerignore`

Write: the full text block under `#### .dockerignore` below.

Verify from `ROOT`:

```bash
cat .dockerignore
```

#### 2.8 Create `apps/api/Dockerfile`

Write: the full Dockerfile block under `#### apps/api/Dockerfile` below. Do not type lowercase `from`, `copy`, or `run`, and do not use paths like `.apps/api` or `aps/api`.

Verify from `API`:

```bash
cat Dockerfile
```

#### 2.9 Create root `docker-compose.yml`

Write: the full YAML block under `#### docker-compose.yml` below. This file must be at `ROOT`, not inside `apps/api`.

Verify from `ROOT`:

```bash
cat docker-compose.yml
```

#### 2.10 Create `apps/api/prisma/schema.prisma`

Write: the full Prisma block under `#### apps/api/prisma/schema.prisma` below. This file must not be empty. The first line of the real file must start with `generator client {`, not ` ```prisma `, and the last line must not be a Markdown fence.

Verify from `API`:

```bash
head -n 1 prisma/schema.prisma
npx --no-install prisma validate --schema prisma/schema.prisma
```

#### 2.11 Create `apps/api/prisma/seed.ts`

Write: the full TypeScript block under `#### apps/api/prisma/seed.ts` below.

Verify from `API`:

```bash
cat prisma/seed.ts
```

#### 2.12 Create `apps/api/src/games/content.ts`

Write: the full TypeScript block under `#### apps/api/src/games/content.ts` below.

Verify from `API`:

```bash
cat src/games/content.ts
```

#### 2.13 Check no Phase 1 file is empty

Workdir: `ROOT`

```bash
wc -c apps/api/package.json apps/api/tsconfig.json apps/api/.eslintrc.cjs apps/api/jest.config.cjs apps/api/.env.example apps/api/.dockerignore .dockerignore apps/api/Dockerfile docker-compose.yml apps/api/prisma/schema.prisma apps/api/prisma/seed.ts apps/api/src/games/content.ts
```

Every number must be greater than `0`. If any file shows `0`, reopen it and paste the correct block again.

### Step 3 — install backend dependencies

Workdir: `API`

```bash
cd /d/resturantFunSystem/apps/api
npm install
```

This creates `apps/api/node_modules` and `apps/api/package-lock.json`. Do not use `npm ci` yet.

### Step 4 — create the local env file

Workdir: `API`

```bash
cd /d/resturantFunSystem/apps/api
cp .env.example .env
```

If `.env.example` is missing, create it from Phase 1 first. In Git Bash, `Copy-Item` is not available.

### Step 5 — start PostgreSQL and Redis

Workdir: `ROOT`

```bash
cd /d/resturantFunSystem
docker compose config
docker compose up -d postgres redis
docker compose ps
```

`docker compose config` should print the parsed Compose file. `docker compose ps` should show `postgres` and `redis` running or healthy. If Docker says “no configuration file provided”, you forgot the root `docker-compose.yml`.

### Step 6 — generate Prisma Client

Workdir: `API`

```bash
cd /d/resturantFunSystem/apps/api
npx prisma validate --schema prisma/schema.prisma
npm run prisma:generate
```

`prisma validate` only checks syntax. Also open `prisma/schema.prisma` and confirm it contains all models and enums from Phase 1. Run `npm run prisma:generate` after installing dependencies and after every schema change.

### Step 7 — migrate and seed the database

Workdir: `API`

```bash
cd /d/resturantFunSystem/apps/api
npm run prisma:migrate
npm run prisma:seed
```

When Prisma asks for a migration name, type `init` for the first migration. The seed creates `customer@example.com`, `waiter@example.com`, and `chef@example.com`, all with password `Password123!`.

### Step 8 — start the API

Workdir: `API`

```bash
cd /d/resturantFunSystem/apps/api
npm run dev
```

The API should listen on port `3001`. Keep this terminal open. For the next checks, open a second Git Bash terminal.

### Step 9 — check health and docs

Workdir: any directory

```bash
curl -i http://localhost:3001/api/v1/health
curl -I http://localhost:3001/docs
```

`health` should return JSON. `/docs` should return a successful HTTP response and open Swagger UI in a browser.

### Step 10 — create Phase 3 files, then smoke-test core routes

Create every file listed in Phase 3 before running these checks. Keep `npm run dev` running.

Workdir: any directory

```bash
BASE=http://localhost:3001/api/v1

LOGIN_JSON=$(curl -s -X POST "$BASE/auth/login" \
  -H 'Content-Type: application/json' \
  -d '{"email":"customer@example.com","password":"Password123!"}')

TOKEN=$(printf '%s' "$LOGIN_JSON" | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>process.stdout.write(JSON.parse(s).accessToken))")
USER_ID=$(printf '%s' "$LOGIN_JSON" | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>process.stdout.write(JSON.parse(s).user.id))")

curl -s -H "Authorization: Bearer $TOKEN" "$BASE/auth/me"

TABLES_JSON=$(curl -s -H "Authorization: Bearer $TOKEN" "$BASE/tables")
TABLE_ID=$(printf '%s' "$TABLES_JSON" | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>process.stdout.write(JSON.parse(s)[0].id))")

MENU_JSON=$(curl -s "$BASE/menu/$TABLE_ID")
MENU_ID=$(printf '%s' "$MENU_JSON" | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>process.stdout.write(JSON.parse(s)[0].id))")

curl -s -X POST "$BASE/orders" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d "{\"tableId\":\"$TABLE_ID\",\"items\":[{\"menuId\":\"$MENU_ID\",\"quantity\":1}]}"
```

`auth/me`, `tables`, and `menu/:tableId` should return data. `POST orders` should return `201`.

### Step 11 — create Phase 4 files, then smoke-test staff routes

Use the same second terminal. If it is a new terminal, rerun Step 10 first so `BASE`, `TOKEN`, and `TABLE_ID` exist.

```bash
WAITER_JSON=$(curl -s -X POST "$BASE/auth/login" \
  -H 'Content-Type: application/json' \
  -d '{"email":"waiter@example.com","password":"Password123!"}')
WAITER_TOKEN=$(printf '%s' "$WAITER_JSON" | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>process.stdout.write(JSON.parse(s).accessToken))")

CHEF_JSON=$(curl -s -X POST "$BASE/auth/login" \
  -H 'Content-Type: application/json' \
  -d '{"email":"chef@example.com","password":"Password123!"}')
CHEF_TOKEN=$(printf '%s' "$CHEF_JSON" | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>process.stdout.write(JSON.parse(s).accessToken))")

curl -s -H "Authorization: Bearer $WAITER_TOKEN" "$BASE/waiter/orders"
curl -s -H "Authorization: Bearer $CHEF_TOKEN" "$BASE/chef/tickets"

curl -s -X POST "$BASE/call-waiter" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d "{\"tableId\":\"$TABLE_ID\",\"note\":\"Need menus\"}"

curl -s -H "Authorization: Bearer $TOKEN" "$BASE/notifications"
```

Staff routes should accept waiter/chef tokens and reject the customer token with `403`.

### Step 12 — create Phase 5 files, then smoke-test games and rewards

Use the same second terminal with variables from Step 10 still available.

```bash
GAME_JSON=$(curl -s -X POST "$BASE/games/start" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d "{\"tableId\":\"$TABLE_ID\",\"type\":\"TIC_TAC_TOE\"}")

GAME_ID=$(printf '%s' "$GAME_JSON" | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>process.stdout.write(JSON.parse(s).id))")

curl -s -H "Authorization: Bearer $TOKEN" "$BASE/games/$GAME_ID"

curl -s -X POST "$BASE/games/submit" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d "{\"sessionId\":\"$GAME_ID\"}"

curl -s -H "Authorization: Bearer $TOKEN" "$BASE/rewards/$USER_ID"
```

The reward may appear shortly after `games/submit` because the reward job is queued.

### Step 13 — create Phase 6 files, then run final verification

Stop the dev server first with `Ctrl+C` if it is still running.

Workdir: `API`

```bash
cd /d/resturantFunSystem/apps/api
npm run lint
npx tsc --noEmit
npm test
npm run build
```

Optional compiled-server check:

```bash
npm start
```

Stop it with `Ctrl+C`.

Workdir: `ROOT`

```bash
cd /d/resturantFunSystem
docker build -f apps/api/Dockerfile -t restaurant-fun-api:ci .
docker compose down
```

### Step 14 — use `npm ci` only after Step 3 succeeds

Workdir: `API`

```bash
cd /d/resturantFunSystem/apps/api
npm ci
```

Only run this if `apps/api/package.json` and `apps/api/package-lock.json` both exist. If you get `EPERM` on a Next.js file, you ran npm from the wrong folder or the root dev server is holding the file.

## Full planned tree

```text
resturantFunSystem/
├── .dockerignore
├── .github/
│   └── workflows/
│       └── ci.yml
├── docker-compose.yml
└── apps/
    └── api/
        ├── .dockerignore
        ├── .env.example
        ├── .eslintrc.cjs
        ├── Dockerfile
        ├── jest.config.cjs
        ├── package.json
        ├── tsconfig.json
        ├── prisma/
        │   ├── schema.prisma
        │   └── seed.ts
        ├── src/
        │   ├── app.ts
        │   ├── config/
        │   │   └── env.ts
        │   ├── context.ts
        │   ├── domain/
        │   │   ├── order-state.ts
        │   │   └── reward-formula.ts
        │   ├── games/
        │   │   ├── content.ts
        │   │   ├── engines.ts
        │   │   └── games.service.ts
        │   ├── lib/
        │   │   ├── async-handler.ts
        │   │   ├── errors.ts
        │   │   ├── jwt.ts
        │   │   ├── prisma.ts
        │   │   ├── redis.ts
        │   │   └── validate.ts
        │   ├── middleware/
        │   │   ├── auth.ts
        │   │   ├── error.ts
        │   │   └── not-found.ts
        │   ├── openapi.ts
        │   ├── queues/
        │   │   ├── constants.ts
        │   │   ├── producers.ts
        │   │   └── workers.ts
        │   ├── realtime.ts
        │   ├── routes/
        │   │   ├── auth.ts
        │   │   ├── call-waiter.ts
        │   │   ├── chef.ts
        │   │   ├── games.ts
        │   │   ├── health.ts
        │   │   ├── index.ts
        │   │   ├── menu.ts
        │   │   ├── notifications.ts
        │   │   ├── orders.ts
        │   │   ├── qr.ts
        │   │   ├── rewards.ts
        │   │   ├── tables.ts
        │   │   ├── users.ts
        │   │   └── waiter.ts
        │   ├── server.ts
        │   ├── services/
        │   │   ├── auth.service.ts
        │   │   ├── games.service.ts
        │   │   ├── menu.service.ts
        │   │   ├── notifications.service.ts
        │   │   ├── orders.service.ts
        │   │   ├── rewards.service.ts
        │   │   ├── tables.service.ts
        │   │   └── users.service.ts
        │   └── types/
        │       └── express.d.ts
        └── test/
            ├── games.service.test.ts
            ├── order-state.test.ts
            └── reward-formula.test.ts
```

## Phase 1 — project setup

### First command for this phase

Workdir: `ROOT`

```powershell
New-Item -ItemType Directory -Force -Path @(
  '.github/workflows',
  'apps/api/prisma',
  'apps/api/src/config',
  'apps/api/src/domain',
  'apps/api/src/games',
  'apps/api/src/lib',
  'apps/api/src/middleware',
  'apps/api/src/queues',
  'apps/api/src/routes',
  'apps/api/src/services',
  'apps/api/src/types',
  'apps/api/test'
)
```

Git Bash/macOS/Linux equivalent:

```bash
mkdir -p .github/workflows apps/api/prisma apps/api/src/config apps/api/src/domain apps/api/src/games apps/api/src/lib apps/api/src/middleware apps/api/src/queues apps/api/src/routes apps/api/src/services apps/api/src/types apps/api/test
```

Create the folders first, then create every file listed in Phase 1, then run the Phase 1 commands at the end of this phase.

#### `apps/api/package.json`
Purpose: Defines the API package, scripts, and runtime dependencies.

```json
{
  "name": "restaurant-fun-api",
  "version": "1.0.0",
  "private": true,
  "engines": {
    "node": ">=20"
  },
  "scripts": {
    "dev": "ts-node-dev --respawn --transpile-only src/server.ts",
    "build": "tsc -p tsconfig.json",
    "start": "node dist/src/server.js",
    "lint": "eslint \"src/**/*.ts\" \"prisma/**/*.ts\" \"test/**/*.ts\"",
    "test": "jest --runInBand",
    "prisma:generate": "prisma generate --schema prisma/schema.prisma",
    "prisma:migrate": "prisma migrate dev --schema prisma/schema.prisma",
    "prisma:deploy": "prisma migrate deploy --schema prisma/schema.prisma",
    "prisma:seed": "ts-node --transpile-only prisma/seed.ts"
  },
  "dependencies": {
    "@prisma/client": "^5.22.0",
    "@socket.io/redis-adapter": "^8.3.0",
    "argon2": "^0.41.1",
    "bullmq": "^5.34.0",
    "cookie-parser": "^1.4.7",
    "dotenv": "^16.4.7",
    "express": "^4.21.2",
    "ioredis": "^5.4.2",
    "jsonwebtoken": "^9.0.2",
    "qrcode": "^1.5.4",
    "socket.io": "^4.8.1",
    "swagger-ui-express": "^5.0.1",
    "zod": "^3.24.1"
  },
  "devDependencies": {
    "@types/cookie-parser": "^1.4.8",
    "@types/express": "^4.17.21",
    "@types/jest": "^29.5.14",
    "@types/jsonwebtoken": "^9.0.7",
    "@types/node": "^20.17.10",
    "@types/qrcode": "^1.5.5",
    "@types/supertest": "^6.0.2",
    "@types/swagger-ui-express": "^4.1.8",
    "@typescript-eslint/eslint-plugin": "^8.18.0",
    "@typescript-eslint/parser": "^8.18.0",
    "eslint": "^8.57.1",
    "jest": "^29.7.0",
    "prisma": "^5.22.0",
    "supertest": "^7.0.0",
    "ts-jest": "^29.2.5",
    "ts-node": "^10.9.2",
    "ts-node-dev": "^2.0.0",
    "typescript": "^5.7.2"
  }
}
```

#### `apps/api/tsconfig.json`
Purpose: Configures strict TypeScript compilation for source, seed, and tests.

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "moduleResolution": "node",
    "lib": ["ES2022"],
    "strict": true,
    "noImplicitOverride": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "forceConsistentCasingInFileNames": true,
    "baseUrl": ".",
    "outDir": "dist",
    "sourceMap": true,
    "types": ["node", "jest"]
  },
  "include": ["src/**/*.ts", "prisma/**/*.ts", "test/**/*.ts"],
  "exclude": ["node_modules", "dist"]
}
```

#### `apps/api/.eslintrc.cjs`
Purpose: Configures TypeScript-aware linting for the API.

```js
module.exports = {
  root: true,
  env: {
    node: true,
    es2022: true,
    jest: true
  },
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 2022,
    sourceType: 'module'
  },
  plugins: ['@typescript-eslint'],
  extends: ['eslint:recommended', 'plugin:@typescript-eslint/recommended'],
  ignorePatterns: ['dist', 'node_modules', 'coverage'],
  rules: {
    '@typescript-eslint/no-explicit-any': 'off'
  }
};
```

#### `apps/api/jest.config.cjs`
Purpose: Configures Jest with ts-jest for the supplied tests.

```js
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/test'],
  testMatch: ['**/*.test.ts'],
  moduleFileExtensions: ['ts', 'js', 'json'],
  clearMocks: true,
  collectCoverageFrom: ['src/**/*.ts']
};
```

#### `apps/api/.env.example`
Purpose: Lists every required runtime setting.

```dotenv
NODE_ENV=development
PORT=3001
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/restaurant?schema=public
REDIS_URL=redis://localhost:6379
JWT_ACCESS_SECRET=replace_with_a_long_random_access_secret_at_least_32_chars
JWT_REFRESH_SECRET=replace_with_a_long_random_refresh_secret_at_least_32_chars
JWT_ACCESS_TTL=15m
JWT_REFRESH_TTL=7d
WEB_URL=http://localhost:3000
CORS_ORIGIN=http://localhost:3000
COOKIE_SAMESITE=lax
COOKIE_SECURE=false
```

#### `apps/api/.dockerignore`
Purpose: Keeps the API build context small and excludes secrets.

```text
node_modules
dist
coverage
*.log
.env
.git
```

#### `.dockerignore`
Purpose: Keeps the root Docker build context small and excludes secrets.

```text
node_modules
**/node_modules
dist
**/dist
.next
.git
.github
coverage
*.log
.env
apps/api/.env
```

#### `apps/api/Dockerfile`
Purpose: Builds a multi-stage production image with generated Prisma Client.

```dockerfile
FROM node:20-alpine AS deps
WORKDIR /app
COPY apps/api/package.json ./apps/api/package.json
RUN npm install --prefix apps/api --no-audit --no-fund
COPY apps/api/prisma ./apps/api/prisma
RUN npm run prisma:generate --prefix apps/api

FROM node:20-alpine AS build
WORKDIR /app
COPY --from=deps /app/apps/api/node_modules ./apps/api/node_modules
COPY . .
RUN npm run build --prefix apps/api

FROM node:20-alpine AS run
WORKDIR /app
ENV NODE_ENV=production
COPY --from=deps /app/apps/api/node_modules ./apps/api/node_modules
COPY --from=build /app/apps/api/package.json ./apps/api/package.json
COPY --from=build /app/apps/api/prisma ./apps/api/prisma
COPY --from=build /app/apps/api/dist ./apps/api/dist
EXPOSE 3001
CMD ["node", "apps/api/dist/src/server.js"]
```

#### `docker-compose.yml`
Purpose: Runs PostgreSQL, Redis, and the API locally.

```yaml
services:
  postgres:
    image: postgres:16-alpine
    restart: unless-stopped
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: restaurant
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 5s
      retries: 10

  redis:
    image: redis:7-alpine
    restart: unless-stopped
    command: ["redis-server", "--appendonly", "yes"]
    ports:
      - "6379:6379"
    volumes:
      - redisdata:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 5s
      retries: 10

  api:
    build:
      context: .
      dockerfile: apps/api/Dockerfile
    restart: unless-stopped
    env_file:
      - ./apps/api/.env
    environment:
      DATABASE_URL: postgresql://postgres:postgres@postgres:5432/restaurant?schema=public
      REDIS_URL: redis://redis:6379
    ports:
      - "3001:3001"
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy

volumes:
  pgdata:
  redisdata:
```

#### `apps/api/prisma/schema.prisma`
Purpose: Defines PostgreSQL models, enums, relations, and indexes for all phases.

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum Role {
  CUSTOMER
  WAITER
  CHEF
}

enum TableStatus {
  FREE
  OCCUPIED
  RESERVED
}

enum QrSessionStatus {
  ACTIVE
  EXPIRED
  REVOKED
}

enum MenuCategory {
  STARTER
  MAIN
  DESSERT
  DRINK
}

enum OrderStatus {
  PENDING
  CONFIRMED
  PREPARING
  READY
  SERVED
}

enum OrderSource {
  QR
  WAITER
}

enum CallStatus {
  OPEN
  ACKNOWLEDGED
  CLOSED
}

enum GameType {
  TIC_TAC_TOE
  MEMORY
  TRIVIA
  WORD_SCRAMBLE
}

enum GameStatus {
  ACTIVE
  COMPLETED
  ABANDONED
}

enum RewardStatus {
  AVAILABLE
  REDEEMED
  EXPIRED
}

enum NotificationType {
  INFO
  ORDER
  GAME
  REWARD
  CALL_WAITER
}

model User {
  id           String       @id @default(uuid())
  email        String       @unique
  password     String
  name         String
  role         Role         @default(CUSTOMER)
  tableId      String?
  table        Table?       @relation(fields: [tableId], references: [id], onDelete: SetNull)
  orders       Order[]
  assignedOrders Order[]    @relation("OrderAssignee")
  statusEvents OrderStatusEvent[]
  callWaiters  CallWaiter[]
  gameSessions GameSession[]
  gameMoves    GameMove[]
  rewards      Reward[]
  notifications Notification[]
  createdAt    DateTime     @default(now())
  updatedAt    DateTime     @updatedAt

  @@index([role])
  @@index([tableId])
}

model Table {
  id           String        @id @default(uuid())
  number       Int           @unique
  seats        Int
  status       TableStatus   @default(FREE)
  qrCodeUrl    String?
  users        User[]
  orders       Order[]
  qrSessions   QrSession[]
  callWaiters  CallWaiter[]
  gameSessions GameSession[]
  createdAt    DateTime      @default(now())
  updatedAt    DateTime      @updatedAt
}

model QrSession {
  id        String          @id @default(uuid())
  tableId   String
  table     Table           @relation(fields: [tableId], references: [id], onDelete: Cascade)
  token     String          @unique
  status    QrSessionStatus @default(ACTIVE)
  expiresAt DateTime
  createdAt DateTime        @default(now())

  @@index([tableId, status])
}

model Menu {
  id          String       @id @default(uuid())
  name        String
  description String
  price       Decimal      @db.Decimal(10, 2)
  category    MenuCategory
  available   Boolean      @default(true)
  imageUrl    String?
  orderItems  OrderItem[]
  createdAt   DateTime     @default(now())
  updatedAt   DateTime     @updatedAt

  @@index([available, category])
}

model Order {
  id          String             @id @default(uuid())
  tableId     String
  table       Table              @relation(fields: [tableId], references: [id], onDelete: Cascade)
  userId      String?
  user        User?              @relation(fields: [userId], references: [id], onDelete: SetNull)
  assignedToId String?
  assignedTo  User?              @relation("OrderAssignee", fields: [assignedToId], references: [id], onDelete: SetNull)
  status      OrderStatus        @default(PENDING)
  source      OrderSource        @default(QR)
  total       Decimal            @db.Decimal(10, 2)
  items       OrderItem[]
  events      OrderStatusEvent[]
  createdAt   DateTime           @default(now())
  updatedAt   DateTime           @updatedAt

  @@index([tableId, status])
  @@index([assignedToId, status])
}

model OrderItem {
  id          String  @id @default(uuid())
  orderId     String
  order       Order   @relation(fields: [orderId], references: [id], onDelete: Cascade)
  menuId      String
  menu        Menu    @relation(fields: [menuId], references: [id], onDelete: Restrict)
  nameSnapshot String
  unitPrice   Decimal @db.Decimal(10, 2)
  quantity    Int
  lineTotal   Decimal @db.Decimal(10, 2)

  @@index([orderId])
}

model OrderStatusEvent {
  id         String       @id @default(uuid())
  orderId    String
  order      Order        @relation(fields: [orderId], references: [id], onDelete: Cascade)
  fromStatus OrderStatus?
  toStatus   OrderStatus
  reason     String?
  actorId    String?
  actor      User?        @relation(fields: [actorId], references: [id], onDelete: SetNull)
  createdAt  DateTime     @default(now())

  @@index([orderId, createdAt])
}

model CallWaiter {
  id            String     @id @default(uuid())
  tableId       String
  table         Table      @relation(fields: [tableId], references: [id], onDelete: Cascade)
  userId        String?
  user          User?      @relation(fields: [userId], references: [id], onDelete: SetNull)
  status        CallStatus @default(OPEN)
  note          String?
  createdAt     DateTime   @default(now())
  acknowledgedAt DateTime?
  closedAt      DateTime?

  @@index([status, createdAt])
}

model GameSession {
  id           String      @id @default(uuid())
  tableId      String
  table        Table       @relation(fields: [tableId], references: [id], onDelete: Cascade)
  userId       String
  user         User        @relation(fields: [userId], references: [id], onDelete: Cascade)
  type         GameType
  status       GameStatus  @default(ACTIVE)
  score        Int         @default(0)
  wrongAnswers Int         @default(0)
  state        Json
  startedAt    DateTime    @default(now())
  completedAt  DateTime?
  moves        GameMove[]
  createdAt    DateTime    @default(now())
  updatedAt    DateTime    @updatedAt

  @@index([userId, status])
  @@index([tableId, type])
}

model GameMove {
  id        String      @id @default(uuid())
  sessionId String
  session   GameSession @relation(fields: [sessionId], references: [id], onDelete: Cascade)
  userId    String
  user      User        @relation(fields: [userId], references: [id], onDelete: Cascade)
  moveNo    Int
  payload   Json
  createdAt DateTime    @default(now())

  @@unique([sessionId, moveNo])
}

model Reward {
  id         String       @id @default(uuid())
  userId     String
  user       User         @relation(fields: [userId], references: [id], onDelete: Cascade)
  sessionId  String?
  points     Int
  status     RewardStatus @default(AVAILABLE)
  reason     String?
  createdAt  DateTime     @default(now())
  redeemedAt DateTime?

  @@unique([userId, sessionId])
  @@index([userId, status])
}

model Notification {
  id        String           @id @default(uuid())
  userId    String
  user      User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  type      NotificationType
  title     String
  body      String
  data      Json?
  read      Boolean          @default(false)
  createdAt DateTime         @default(now())

  @@index([userId, read, createdAt])
}
```

#### `apps/api/prisma/seed.ts`
Purpose: Seeds deterministic users, tables, QR sessions, and menu items.

```ts
import { PrismaClient, MenuCategory, QrSessionStatus, Role, TableStatus } from '@prisma/client';
import argon2 from 'argon2';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const password = await argon2.hash('Password123!');

  const users = [
    { email: 'customer@example.com', name: 'Customer', role: Role.CUSTOMER },
    { email: 'waiter@example.com', name: 'Waiter', role: Role.WAITER },
    { email: 'chef@example.com', name: 'Chef', role: Role.CHEF }
  ];

  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: { name: user.name, role: user.role, password },
      create: { ...user, password }
    });
  }

  for (let number = 1; number <= 8; number += 1) {
    const table = await prisma.table.upsert({
      where: { number },
      update: { seats: 4, status: TableStatus.FREE },
      create: { number, seats: 4, status: TableStatus.FREE }
    });

    const token = `seed-qr-${number}-${table.id}`;
    await prisma.qrSession.upsert({
      where: { token },
      update: { status: QrSessionStatus.ACTIVE, expiresAt: new Date(Date.now() + 86_400_000) },
      create: {
        tableId: table.id,
        token,
        status: QrSessionStatus.ACTIVE,
        expiresAt: new Date(Date.now() + 86_400_000)
      }
    });

    await prisma.table.update({
      where: { id: table.id },
      data: { qrCodeUrl: `/api/v1/qr/${table.id}` }
    });
  }

  const menu = [
    { name: 'Garlic Bread', description: 'Toasted sourdough with garlic butter', price: 4.5, category: MenuCategory.STARTER },
    { name: 'Caesar Salad', description: 'Romaine, parmesan, croutons', price: 7.25, category: MenuCategory.STARTER },
    { name: 'Margherita Pizza', description: 'Tomato, mozzarella, basil', price: 12.5, category: MenuCategory.MAIN },
    { name: 'Grilled Chicken', description: 'Herb chicken with seasonal vegetables', price: 15.75, category: MenuCategory.MAIN },
    { name: 'Chocolate Cake', description: 'Rich chocolate sponge with ganache', price: 6.5, category: MenuCategory.DESSERT },
    { name: 'Sparkling Water', description: '500 ml bottle', price: 2.25, category: MenuCategory.DRINK }
  ];

  for (const item of menu) {
    const existing = await prisma.menu.findFirst({ where: { name: item.name } });
    if (existing) {
      await prisma.menu.update({ where: { id: existing.id }, data: item });
    } else {
      await prisma.menu.create({ data: item });
    }
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error: unknown) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
```

#### `apps/api/src/games/content.ts`
Purpose: Stores built-in trivia and word-scramble content.

```ts
export interface TriviaQuestion {
  id: string;
  prompt: string;
  options: string[];
  answerIndex: number;
}

export interface WordScrambleItem {
  id: string;
  scrambled: string;
  answer: string;
}

export const TRIVIA_QUESTIONS: TriviaQuestion[] = [
  { id: 't1', prompt: 'Which planet is known as the Red Planet?', options: ['Venus', 'Mars', 'Jupiter', 'Mercury'], answerIndex: 1 },
  { id: 't2', prompt: 'How many sides does a hexagon have?', options: ['Five', 'Six', 'Seven', 'Eight'], answerIndex: 1 },
  { id: 't3', prompt: 'What is the capital of France?', options: ['Lyon', 'Nice', 'Paris', 'Marseille'], answerIndex: 2 },
  { id: 't4', prompt: 'Which language runs in a browser?', options: ['Rust', 'Go', 'JavaScript', 'Elixir'], answerIndex: 2 },
  { id: 't5', prompt: 'What is 12 x 3?', options: ['26', '36', '42', '48'], answerIndex: 1 }
];

export const WORD_SCRAMBLE_ITEMS: WordScrambleItem[] = [
  { id: 'w1', scrambled: 'pizza', answer: 'pizza' },
  { id: 'w2', scrambled: 'pasta', answer: 'pasta' },
  { id: 'w3', scrambled: 'salad', answer: 'salad' },
  { id: 'w4', scrambled: 'soup', answer: 'soup' },
  { id: 'w5', scrambled: 'cake', answer: 'cake' }
];
```

### Commands after Phase 1 files

Workdir: `API`

```powershell
npm install
Copy-Item -Path .env.example -Destination .env
npx prisma validate --schema prisma/schema.prisma
npm run prisma:generate
```

Git Bash/macOS/Linux equivalent:

```bash
npm install
cp .env.example .env
npx prisma validate --schema prisma/schema.prisma
npm run prisma:generate
```

Workdir: `ROOT`

```powershell
docker compose config
docker compose up -d postgres redis
docker compose ps
```

Workdir: `API`

```powershell
npm run prisma:migrate
npm run prisma:seed
npm run dev
```

Run `npm run prisma:migrate` only after `docker compose ps` shows PostgreSQL as healthy. Stop `npm run dev` with `Ctrl+C` when you are done testing.

## Phase 2 — core runtime and middleware

#### `apps/api/src/config/env.ts`
Purpose: Parses and validates environment variables at startup.

```ts
import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3001),
  DATABASE_URL: z.string().min(1),
  REDIS_URL: z.string().min(1),
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_ACCESS_TTL: z.string().min(1).default('15m'),
  JWT_REFRESH_TTL: z.string().min(1).default('7d'),
  WEB_URL: z.string().url().default('http://localhost:3000'),
  CORS_ORIGIN: z.string().min(1).default('http://localhost:3000'),
  COOKIE_SAMESITE: z.enum(['lax', 'strict', 'none']).default('lax'),
  COOKIE_SECURE: z.enum(['true', 'false']).default('false')
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  throw new Error(`Invalid environment configuration: ${parsed.error.issues.map((issue) => issue.path.join('.')).join(', ')}`);
}

export const env = {
  ...parsed.data,
  COOKIE_SECURE: parsed.data.COOKIE_SECURE === 'true',
  isProduction: parsed.data.NODE_ENV === 'production'
};
```

#### `apps/api/src/lib/prisma.ts`
Purpose: Exposes a single PrismaClient instance.

```ts
import { PrismaClient } from '@prisma/client';

export const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'test' ? [] : ['warn', 'error']
});
```

#### `apps/api/src/lib/redis.ts`
Purpose: Exposes shared Redis clients for data, BullMQ, and Socket.IO.

```ts
import Redis from 'ioredis';
import { env } from '../config/env';

export const redis = new Redis(env.REDIS_URL, { maxRetriesPerRequest: null });
export const pub = new Redis(env.REDIS_URL, { maxRetriesPerRequest: null });
export const sub = new Redis(env.REDIS_URL, { maxRetriesPerRequest: null });

export async function connectRedis(): Promise<void> {
  await Promise.all([
    redis.ping(),
    pub.ping(),
    sub.ping()
  ]);
}

export async function disconnectRedis(): Promise<void> {
  redis.disconnect();
  pub.disconnect();
  sub.disconnect();
}
```

#### `apps/api/src/lib/errors.ts`
Purpose: Defines typed HTTP errors and helpers.

```ts
export class AppError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export const badRequest = (message: string, details?: unknown): AppError => new AppError(400, 'BAD_REQUEST', message, details);
export const unauthorized = (message = 'Authentication required'): AppError => new AppError(401, 'UNAUTHORIZED', message);
export const forbidden = (message = 'Forbidden'): AppError => new AppError(403, 'FORBIDDEN', message);
export const notFound = (message = 'Resource not found'): AppError => new AppError(404, 'NOT_FOUND', message);
export const conflict = (message: string, details?: unknown): AppError => new AppError(409, 'CONFLICT', message, details);
export const tooManyRequests = (message = 'Too many requests'): AppError => new AppError(429, 'TOO_MANY_REQUESTS', message);

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}
```

#### `apps/api/src/lib/async-handler.ts`
Purpose: Forwards rejected async Express handlers to error middleware.

```ts
import type { NextFunction, Request, RequestHandler, Response } from 'express';

export function asyncHandler(
  handler: (req: Request, res: Response, next: NextFunction) => Promise<unknown>
): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}
```

#### `apps/api/src/lib/validate.ts`
Purpose: Validates request body, query, and params with zod schemas.

```ts
import type { NextFunction, Request, Response } from 'express';
import { ZodTypeAny } from 'zod';
import { badRequest } from './errors';

interface ValidationSchemas {
  body?: ZodTypeAny;
  query?: ZodTypeAny;
  params?: ZodTypeAny;
}

export function validate(schemas: ValidationSchemas) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      if (schemas.body) req.body = schemas.body.parse(req.body);
      if (schemas.query) Object.defineProperty(req, 'query', { value: schemas.query.parse(req.query), writable: true });
      if (schemas.params) req.params = schemas.params.parse(req.params) as Record<string, string>;
      next();
    } catch (error) {
      next(badRequest('Request validation failed', error));
    }
  };
}
```

#### `apps/api/src/lib/jwt.ts`
Purpose: Signs and verifies access and refresh JWTs.

```ts
import jwt, { JwtPayload, SignOptions } from 'jsonwebtoken';
import { Role } from '@prisma/client';
import { env } from '../config/env';
import { unauthorized } from './errors';

export interface TokenPayload extends JwtPayload {
  sub: string;
  role: Role;
  tableId?: string | null;
}

export function signAccessToken(payload: Omit<TokenPayload, 'iat' | 'exp'>): string {
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_TTL as SignOptions['expiresIn']
  });
}

export function signRefreshToken(payload: Omit<TokenPayload, 'iat' | 'exp'>): string {
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_TTL as SignOptions['expiresIn']
  });
}

function verify(token: string, secret: string): TokenPayload {
  const decoded = jwt.verify(token, secret);
  if (typeof decoded === 'string' || typeof decoded.sub !== 'string') throw unauthorized('Invalid token');
  return decoded as TokenPayload;
}

export function verifyAccessToken(token: string): TokenPayload {
  return verify(token, env.JWT_ACCESS_SECRET);
}

export function verifyRefreshToken(token: string): TokenPayload {
  return verify(token, env.JWT_REFRESH_SECRET);
}
```

#### `apps/api/src/types/express.d.ts`
Purpose: Declares the authenticated user attached to Express requests.

```ts
import type { Role } from '@prisma/client';

export interface AuthUser {
  id: string;
  email: string;
  role: Role;
  tableId?: string | null;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export {};
```

#### `apps/api/src/middleware/auth.ts`
Purpose: Authenticates JWT requests and authorizes staff roles.

```ts
import type { NextFunction, Request, Response } from 'express';
import { Role } from '@prisma/client';
import { forbidden, unauthorized } from '../lib/errors';
import { verifyAccessToken } from '../lib/jwt';
import { prisma } from '../lib/prisma';

function tokenFromRequest(req: Request): string | undefined {
  const header = req.header('authorization');
  if (header?.startsWith('Bearer ')) return header.slice(7).trim();
  const cookie = (req.cookies as Record<string, string | undefined> | undefined)?.access_token;
  return cookie;
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const token = tokenFromRequest(req);
    if (!token) throw unauthorized();

    const payload = verifyAccessToken(token);
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, role: true, tableId: true }
    });

    if (!user) throw unauthorized('User no longer exists');
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}

export function requireRoles(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) return next(unauthorized());
    if (!roles.includes(req.user.role)) return next(forbidden());
    next();
  };
}
```

#### `apps/api/src/middleware/error.ts`
Purpose: Converts application and Prisma errors into stable JSON responses.

```ts
import type { ErrorRequestHandler } from 'express';
import { Prisma } from '@prisma/client';
import { AppError, isAppError } from '../lib/errors';

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (isAppError(error)) {
    res.status(error.status).json({
      error: { code: error.code, message: error.message, details: error.details ?? null }
    });
    return;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    const status = error.code === 'P2025' ? 404 : error.code === 'P2002' ? 409 : 400;
    const code = error.code === 'P2025' ? 'NOT_FOUND' : error.code === 'P2002' ? 'CONFLICT' : 'DATABASE_ERROR';
    res.status(status).json({ error: { code, message: error.message, details: error.meta ?? null } });
    return;
  }

  if (error instanceof SyntaxError && 'body' in error) {
    res.status(400).json({ error: { code: 'INVALID_JSON', message: 'Malformed JSON body', details: null } });
    return;
  }

  console.error(error);
  res.status(500).json({
    error: { code: 'INTERNAL_ERROR', message: 'Internal server error', details: null }
  });
};
```

#### `apps/api/src/middleware/not-found.ts`
Purpose: Returns a consistent 404 response for unmatched routes.

```ts
import type { RequestHandler } from 'express';
import { notFound } from '../lib/errors';

export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(notFound(`No route for ${req.method} ${req.originalUrl}`));
};
```

#### `apps/api/src/openapi.ts`
Purpose: Defines the OpenAPI document served by Swagger UI.

```ts
const jsonResponse = (description: string) => ({
  description,
  content: { 'application/json': { schema: { type: 'object' } } }
});

const ok = (description: string) => ({ 200: jsonResponse(description) });
const created = (description: string) => ({ 201: jsonResponse(description) });

export const openapiDocument = {
  openapi: '3.0.3',
  info: {
    title: 'Restaurant Fun API',
    version: '1.0.0',
    description: 'Express API for menus, tables, orders, staff workflows, realtime events, games, and rewards.'
  },
  servers: [{ url: 'http://localhost:3001' }],
  tags: [
    { name: 'Auth' },
    { name: 'Users' },
    { name: 'QR' },
    { name: 'Tables' },
    { name: 'Menu' },
    { name: 'Orders' },
    { name: 'Waiter' },
    { name: 'Chef' },
    { name: 'Games' },
    { name: 'Rewards' },
    { name: 'Notifications' },
    { name: 'Health' }
  ],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      cookieAuth: { type: 'apiKey', in: 'cookie', name: 'access_token' }
    },
    schemas: {
      Error: {
        type: 'object',
        properties: {
          error: {
            type: 'object',
            properties: {
              code: { type: 'string' },
              message: { type: 'string' },
              details: { nullable: true }
            }
          }
        }
      },
      LoginInput: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email' },
          password: { type: 'string', minLength: 8 }
        }
      },
      RegisterInput: {
        type: 'object',
        required: ['email', 'password', 'name'],
        properties: {
          email: { type: 'string', format: 'email' },
          password: { type: 'string', minLength: 8 },
          name: { type: 'string', minLength: 1 },
          role: { type: 'string', enum: ['CUSTOMER', 'WAITER', 'CHEF'] },
          tableId: { type: 'string', format: 'uuid', nullable: true }
        }
      },
      OrderInput: {
        type: 'object',
        required: ['tableId', 'items'],
        properties: {
          tableId: { type: 'string', format: 'uuid' },
          source: { type: 'string', enum: ['QR', 'WAITER'] },
          items: {
            type: 'array',
            items: {
              type: 'object',
              required: ['menuId', 'quantity'],
              properties: {
                menuId: { type: 'string', format: 'uuid' },
                quantity: { type: 'integer', minimum: 1 }
              }
            }
          }
        }
      },
      GameInput: {
        type: 'object',
        required: ['tableId', 'type'],
        properties: {
          tableId: { type: 'string', format: 'uuid' },
          type: { type: 'string', enum: ['TIC_TAC_TOE', 'MEMORY', 'TRIVIA', 'WORD_SCRAMBLE'] }
        }
      }
    }
  },
  security: [{ bearerAuth: [] }, { cookieAuth: [] }],
  paths: {
    '/api/v1/auth/register': { post: { tags: ['Auth'], summary: 'Register a user', security: [], responses: created('Registered user') } },
    '/api/v1/auth/login': { post: { tags: ['Auth'], summary: 'Log in', security: [], responses: ok('Tokens and user') } },
    '/api/v1/auth/refresh': { post: { tags: ['Auth'], summary: 'Refresh tokens', security: [], responses: ok('New tokens') } },
    '/api/v1/auth/logout': { post: { tags: ['Auth'], summary: 'Log out', responses: ok('Logged out') } },
    '/api/v1/auth/me': { get: { tags: ['Auth'], summary: 'Current user', responses: ok('Current user') } },
    '/api/v1/users/me': { get: { tags: ['Users'], summary: 'Current user profile', responses: ok('Profile') } },
    '/api/v1/users/{id}': { get: { tags: ['Users'], summary: 'User by id', parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }], responses: ok('User') } },
    '/api/v1/qr/{tableId}': { get: { tags: ['QR'], summary: 'Public QR payload for a table', security: [], parameters: [{ in: 'path', name: 'tableId', required: true, schema: { type: 'string' } }], responses: ok('QR payload') } },
    '/api/v1/tables': { get: { tags: ['Tables'], summary: 'List tables', responses: ok('Tables') } },
    '/api/v1/tables/{id}/status': { patch: { tags: ['Tables'], summary: 'Update table status', parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }], responses: ok('Updated table') } },
    '/api/v1/menu/{tableId}': { get: { tags: ['Menu'], summary: 'Public menu for a table', security: [], parameters: [{ in: 'path', name: 'tableId', required: true, schema: { type: 'string' } }], responses: ok('Menu items') } },
    '/api/v1/menu': {
      get: { tags: ['Menu'], summary: 'List menu items', responses: ok('Menu items') },
      post: { tags: ['Menu'], summary: 'Create menu item', responses: created('Menu item') }
    },
    '/api/v1/menu/{id}': {
      patch: { tags: ['Menu'], summary: 'Update menu item', parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }], responses: ok('Menu item') },
      delete: { tags: ['Menu'], summary: 'Delete menu item', parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }], responses: ok('Deleted') }
    },
    '/api/v1/orders': {
      post: { tags: ['Orders'], summary: 'Place an order', responses: created('Order') },
      get: { tags: ['Orders'], summary: 'List orders', responses: ok('Orders') }
    },
    '/api/v1/orders/table/{tableId}': { get: { tags: ['Orders'], summary: 'Orders for a table', parameters: [{ in: 'path', name: 'tableId', required: true, schema: { type: 'string' } }], responses: ok('Orders') } },
    '/api/v1/orders/{id}': { get: { tags: ['Orders'], summary: 'Order by id', parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }], responses: ok('Order') } },
    '/api/v1/orders/{id}/status': { patch: { tags: ['Orders'], summary: 'Transition order status', parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }], responses: ok('Updated order') } },
    '/api/v1/call-waiter': { post: { tags: ['Waiter'], summary: 'Call a waiter', responses: created('Call created') } },
    '/api/v1/waiter/orders': { get: { tags: ['Waiter'], summary: 'Waiter order queue', responses: ok('Orders') } },
    '/api/v1/waiter/orders/{id}/assign': { post: { tags: ['Waiter'], summary: 'Assign an order', parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }], responses: ok('Assigned order') } },
    '/api/v1/waiter/orders/{id}/deliver': { post: { tags: ['Waiter'], summary: 'Deliver an order', parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }], responses: ok('Delivered order') } },
    '/api/v1/chef/tickets': { get: { tags: ['Chef'], summary: 'Kitchen tickets', responses: ok('Tickets') } },
    '/api/v1/chef/orders/{id}/status': { patch: { tags: ['Chef'], summary: 'Update kitchen status', parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }], responses: ok('Updated order') } },
    '/api/v1/chef/orders/{id}/complete': { post: { tags: ['Chef'], summary: 'Complete a ticket', parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }], responses: ok('Completed order') } },
    '/api/v1/games/start': { post: { tags: ['Games'], summary: 'Start a game session', responses: created('Game session') } },
    '/api/v1/games/move': { post: { tags: ['Games'], summary: 'Submit a move', responses: ok('Updated session') } },
    '/api/v1/games/submit': { post: { tags: ['Games'], summary: 'Submit a game score', responses: ok('Completed session') } },
    '/api/v1/games/{sessionId}': { get: { tags: ['Games'], summary: 'Game session by id', parameters: [{ in: 'path', name: 'sessionId', required: true, schema: { type: 'string' } }], responses: ok('Game session') } },
    '/api/v1/rewards/{userId}': { get: { tags: ['Rewards'], summary: 'Rewards for a user', parameters: [{ in: 'path', name: 'userId', required: true, schema: { type: 'string' } }], responses: ok('Rewards') } },
    '/api/v1/rewards/{userId}/redeem': { post: { tags: ['Rewards'], summary: 'Redeem reward points', parameters: [{ in: 'path', name: 'userId', required: true, schema: { type: 'string' } }], responses: ok('Redeemed rewards') } },
    '/api/v1/notifications': { get: { tags: ['Notifications'], summary: 'List notifications', responses: ok('Notifications') } },
    '/api/v1/notifications/{id}/read': { patch: { tags: ['Notifications'], summary: 'Mark notification read', parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }], responses: ok('Notification') } },
    '/api/v1/health': { get: { tags: ['Health'], summary: 'Health check', security: [], responses: ok('Healthy') } }
  }
};
```

#### `apps/api/src/context.ts`
Purpose: Builds and shares service, queue, Redis, and realtime dependencies.

```ts
import { pub, redis, sub } from './lib/redis';
import { prisma } from './lib/prisma';
import { QUEUE_NAMES } from './queues/constants';
import { QueueProducer } from './queues/producers';
import { Realtime } from './realtime';
import { AuthService } from './services/auth.service';
import { GamesService } from './services/games.service';
import { MenuService } from './services/menu.service';
import { NotificationsService } from './services/notifications.service';
import { OrdersService } from './services/orders.service';
import { RewardsService } from './services/rewards.service';
import { TablesService } from './services/tables.service';
import { UsersService } from './services/users.service';

export class Context {
  readonly prisma = prisma;
  readonly redis = redis;
  readonly pub = pub;
  readonly sub = sub;
  readonly realtime = new Realtime(this.redis, this.pub, this.sub);
  readonly orderProducer = new QueueProducer(QUEUE_NAMES.orderPlacement);
  readonly ticketProducer = new QueueProducer(QUEUE_NAMES.kitchenTicket);
  readonly rewardProducer = new QueueProducer(QUEUE_NAMES.rewardCalculation);
  readonly users = new UsersService(this.prisma);
  readonly auth = new AuthService(this.prisma, this.redis);
  readonly notifications = new NotificationsService(this.prisma, this.realtime);
  readonly tables = new TablesService(this.prisma, this.redis);
  readonly menu = new MenuService(this.prisma, this.redis);
  readonly rewards = new RewardsService(this.prisma, this.redis, this.realtime);
  readonly games = new GamesService(this.prisma, this.redis, this.realtime, this.rewardProducer);
  readonly orders = new OrdersService(
    this.prisma,
    this.redis,
    this.realtime,
    this.orderProducer,
    this.ticketProducer,
    this.notifications
  );

  constructor() {
    this.realtime.setContext(this);
  }
}
```

#### `apps/api/src/app.ts`
Purpose: Builds the Express application.

```ts
import express from 'express';
import cookieParser from 'cookie-parser';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env';
import { errorHandler } from './middleware/error';
import { notFoundHandler } from './middleware/not-found';
import { openapiDocument } from './openapi';
import type { Context } from './context';
import { createApiRouter } from './routes';

export function createApp(ctx: Context): express.Express {
  const app = express();

  app.set('trust proxy', 1);
  app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', env.CORS_ORIGIN);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
    if (req.method === 'OPTIONS') {
      res.sendStatus(204);
      return;
    }
    next();
  });
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapiDocument));
  app.use('/api/v1', createApiRouter(ctx));
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
```

#### `apps/api/src/server.ts`
Purpose: Starts the HTTP server, workers, Redis, and Socket.IO.

```ts
import { createServer } from 'http';
import { createApp } from './app';
import { env } from './config/env';
import { Context } from './context';
import { disconnectRedis, connectRedis } from './lib/redis';
import { prisma } from './lib/prisma';
import { startWorkers, stopWorkers } from './queues/workers';

async function bootstrap(): Promise<void> {
  const ctx = new Context();
  await connectRedis();
  await startWorkers(ctx);

  const server = createServer(createApp(ctx));
  ctx.realtime.attach(server);

  server.listen(env.PORT, () => {
    console.log(`API listening on http://localhost:${env.PORT}`);
  });

  const shutdown = async (): Promise<void> => {
    server.close();
    await stopWorkers();
    ctx.realtime.close();
    await disconnectRedis();
    await prisma.$disconnect();
    process.exit(0);
  };

  process.once('SIGTERM', () => void shutdown());
  process.once('SIGINT', () => void shutdown());
}

void bootstrap();
```

#### `apps/api/src/routes/index.ts`
Purpose: Mounts all phase routers under `/api/v1`.

```ts
import { Router } from 'express';
import type { Context } from '../context';
import { createAuthRouter } from './auth';
import { createCallWaiterRouter } from './call-waiter';
import { createChefRouter } from './chef';
import { createGamesRouter } from './games';
import { createHealthRouter } from './health';
import { createMenuRouter } from './menu';
import { createNotificationsRouter } from './notifications';
import { createOrdersRouter } from './orders';
import { createQrRouter } from './qr';
import { createRewardsRouter } from './rewards';
import { createTablesRouter } from './tables';
import { createUsersRouter } from './users';
import { createWaiterRouter } from './waiter';

export function createApiRouter(ctx: Context): Router {
  const router = Router();

  router.use(createHealthRouter(ctx));
  router.use(createAuthRouter(ctx));
  router.use(createUsersRouter(ctx));
  router.use(createQrRouter(ctx));
  router.use(createTablesRouter(ctx));
  router.use(createMenuRouter(ctx));
  router.use(createOrdersRouter(ctx));
  router.use(createCallWaiterRouter(ctx));
  router.use(createWaiterRouter(ctx));
  router.use(createChefRouter(ctx));
  router.use(createGamesRouter(ctx));
  router.use(createRewardsRouter(ctx));
  router.use(createNotificationsRouter(ctx));

  return router;
}
```

### Commands after Phase 2 files

Workdir: `API`

```powershell
npm run prisma:generate
npm run lint
npx tsc --noEmit
npm run dev
```

Keep the dev server running, then open a second terminal. Workdir can be `ROOT` or `API` for these HTTP checks:

```powershell
Invoke-RestMethod http://localhost:3001/api/v1/health
Start-Process http://localhost:3001/docs
```

`health` should return a JSON status. `docs` should open Swagger UI in your browser. Stop the dev server with `Ctrl+C` after the checks.

## Phase 3 — auth, users, tables, QR, menu, orders

#### `apps/api/src/services/auth.service.ts`
Purpose: Implements registration, login, refresh sessions, and logout.

```ts
import { Prisma, Role } from '@prisma/client';
import type Redis from 'ioredis';
import argon2 from 'argon2';
import { randomUUID } from 'crypto';
import { badRequest, conflict, unauthorized } from '../lib/errors';
import { signAccessToken, signRefreshToken, TokenPayload, verifyRefreshToken } from '../lib/jwt';

export interface AuthResult {
  user: { id: string; email: string; name: string; role: Role; tableId: string | null };
  accessToken: string;
  refreshToken: string;
}

export class AuthService {
  constructor(private readonly prisma: PrismaClientLike, private readonly redis: Redis) {}

  async register(input: { email: string; password: string; name: string; role?: Role; tableId?: string | null }): Promise<AuthResult> {
    const email = input.email.toLowerCase().trim();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) throw conflict('Email already registered');

    if (input.tableId) {
      const table = await this.prisma.table.findUnique({ where: { id: input.tableId }, select: { id: true } });
      if (!table) throw badRequest('Unknown tableId');
    }

    const password = await argon2.hash(input.password);
    const user = await this.prisma.user.create({
      data: {
        email,
        password,
        name: input.name.trim(),
        role: input.role ?? Role.CUSTOMER,
        tableId: input.tableId ?? null
      },
      select: { id: true, email: true, name: true, role: true, tableId: true }
    });

    return this.issue(user);
  }

  async login(input: { email: string; password: string }): Promise<AuthResult> {
    const user = await this.prisma.user.findUnique({ where: { email: input.email.toLowerCase().trim() } });
    if (!user || !(await argon2.verify(user.password, input.password))) throw unauthorized('Invalid email or password');
    return this.issue(user);
  }

  async refresh(refreshToken: string): Promise<AuthResult> {
    const sessionKey = `session:${refreshToken}`;
    const stored = await this.redis.get(sessionKey);
    if (!stored) throw unauthorized('Refresh session expired');

    const payload = verifyRefreshToken(refreshToken);
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, name: true, role: true, tableId: true }
    });
    if (!user) throw unauthorized('User no longer exists');

    await this.redis.del(sessionKey);
    return this.issue(user);
  }

  async logout(refreshToken?: string): Promise<void> {
    if (refreshToken) await this.redis.del(`session:${refreshToken}`);
  }

  private async issue(user: {
    id: string;
    email: string;
    name: string;
    role: Role;
    tableId: string | null;
  }): Promise<AuthResult> {
    const payload: Omit<TokenPayload, 'iat' | 'exp'> = {
      sub: user.id,
      role: user.role,
      tableId: user.tableId
    };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken({ ...payload, jti: randomUUID() });
    await this.redis.set(`session:${refreshToken}`, user.id, 'EX', 60 * 60 * 24 * 7);

    return { user, accessToken, refreshToken };
  }
}

type PrismaClientLike = Pick<
  import('@prisma/client').PrismaClient,
  'user' | 'table'
>;
```

#### `apps/api/src/services/users.service.ts`
Purpose: Reads user profiles.

```ts
import type { PrismaClient, Role } from '@prisma/client';
import { notFound } from '../lib/errors';

export class UsersService {
  constructor(private readonly prisma: PrismaClient) {}

  async getById(id: string): Promise<{ id: string; email: string; name: string; role: Role; tableId: string | null }> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, name: true, role: true, tableId: true }
    });
    if (!user) throw notFound('User not found');
    return user;
  }
}
```

#### `apps/api/src/services/tables.service.ts`
Purpose: Lists tables and updates table status.

```ts
import { Prisma, TableStatus } from '@prisma/client';
import type Redis from 'ioredis';
import type { Context } from '../context';
import { notFound } from '../lib/errors';

export class TablesService {
  constructor(private readonly prisma: PrismaClientLike, _redis: Redis) {}

  async list(): Promise<unknown[]> {
    return this.prisma.table.findMany({ orderBy: { number: 'asc' } });
  }

  async updateStatus(id: string, status: TableStatus): Promise<unknown> {
    const table = await this.prisma.table.findUnique({ where: { id } });
    if (!table) throw notFound('Table not found');
    const updated = await this.prisma.table.update({ where: { id }, data: { status } });
    return updated;
  }
}

type PrismaClientLike = Pick<import('@prisma/client').PrismaClient, 'table'>;

export type TablesServiceContext = Context;
```

#### `apps/api/src/services/menu.service.ts`
Purpose: Serves cached public menus and manages menu items.

```ts
import { MenuCategory, Prisma } from '@prisma/client';
import type Redis from 'ioredis';
import { notFound } from '../lib/errors';

const ALL_KEY = 'menu:all';

export class MenuService {
  constructor(private readonly prisma: PrismaClientLike, private readonly redis: Redis) {}

  async listPublic(tableId: string): Promise<unknown[]> {
    const key = `menu:table:${tableId}`;
    const cached = await this.redis.get(key);
    if (cached) return JSON.parse(cached) as unknown[];

    const items = await this.prisma.menu.findMany({
      where: { available: true },
      orderBy: [{ category: 'asc' }, { name: 'asc' }]
    });
    await this.redis.set(key, JSON.stringify(items), 'EX', 300);
    return items;
  }

  async listAll(): Promise<unknown[]> {
    const cached = await this.redis.get(ALL_KEY);
    if (cached) return JSON.parse(cached) as unknown[];
    const items = await this.prisma.menu.findMany({ orderBy: [{ category: 'asc' }, { name: 'asc' }] });
    await this.redis.set(ALL_KEY, JSON.stringify(items), 'EX', 300);
    return items;
  }

  async create(input: CreateMenuInput): Promise<unknown> {
    const item = await this.prisma.menu.create({ data: input });
    await this.invalidate();
    return item;
  }

  async update(id: string, input: Partial<CreateMenuInput>): Promise<unknown> {
    const existing = await this.prisma.menu.findUnique({ where: { id } });
    if (!existing) throw notFound('Menu item not found');
    const item = await this.prisma.menu.update({ where: { id }, data: input });
    await this.invalidate();
    return item;
  }

  async remove(id: string): Promise<void> {
    const existing = await this.prisma.menu.findUnique({ where: { id } });
    if (!existing) throw notFound('Menu item not found');
    await this.prisma.menu.delete({ where: { id } });
    await this.invalidate();
  }

  private async invalidate(): Promise<void> {
    const keys = await this.redis.keys('menu:table:*');
    await Promise.all([this.redis.del(ALL_KEY), ...(keys.length ? [this.redis.del(...keys)] : [])]);
  }
}

interface CreateMenuInput {
  name: string;
  description: string;
  price: Prisma.Decimal | number;
  category: MenuCategory;
  available?: boolean;
  imageUrl?: string | null;
}

type PrismaClientLike = Pick<import('@prisma/client').PrismaClient, 'menu'>;
```

#### `apps/api/src/domain/order-state.ts`
Purpose: Defines and enforces legal order status transitions.

```ts
import { OrderStatus } from '@prisma/client';
import { conflict } from '../lib/errors';

export const ORDER_FLOW: OrderStatus[] = [
  OrderStatus.PENDING,
  OrderStatus.CONFIRMED,
  OrderStatus.PREPARING,
  OrderStatus.READY,
  OrderStatus.SERVED
];

export const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: [OrderStatus.CONFIRMED],
  CONFIRMED: [OrderStatus.PREPARING],
  PREPARING: [OrderStatus.READY],
  READY: [OrderStatus.SERVED],
  SERVED: []
};

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return ALLOWED_TRANSITIONS[from].includes(to);
}

export function assertLegalTransition(from: OrderStatus, to: OrderStatus): void {
  if (!canTransition(from, to)) throw conflict(`Cannot transition order from ${from} to ${to}`);
}
```

#### `apps/api/src/services/notifications.service.ts`
Purpose: Creates, lists, and reads notifications with realtime delivery.

```ts
import { NotificationType, Prisma } from '@prisma/client';
import { notFound } from '../lib/errors';
import type { Realtime } from '../realtime';

export class NotificationsService {
  constructor(private readonly prisma: PrismaClientLike, private readonly realtime: Realtime) {}

  async create(input: {
    userId: string;
    type: NotificationType;
    title: string;
    body: string;
    data?: Prisma.InputJsonValue;
  }): Promise<unknown> {
    const notification = await this.prisma.notification.create({ data: input });
    this.realtime.toCustomer(input.userId, 'notification:new', notification);
    return notification;
  }

  async list(userId: string): Promise<unknown[]> {
    return this.prisma.notification.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
  }

  async markRead(id: string, userId: string): Promise<unknown> {
    const notification = await this.prisma.notification.findFirst({ where: { id, userId } });
    if (!notification) throw notFound('Notification not found');
    return this.prisma.notification.update({ where: { id }, data: { read: true } });
  }
}

type PrismaClientLike = Pick<import('@prisma/client').PrismaClient, 'notification'>;
```

#### `apps/api/src/services/orders.service.ts`
Purpose: Creates orders, enqueues jobs, publishes events, and enforces status flow.

```ts
import { NotificationType, OrderSource, OrderStatus } from '@prisma/client';
import type Redis from 'ioredis';
import type { Context } from '../context';
import { assertLegalTransition } from '../domain/order-state';
import { badRequest, notFound } from '../lib/errors';
import type { QueueProducer } from '../queues/producers';
import type { Realtime } from '../realtime';
import type { NotificationsService } from './notifications.service';

export class OrdersService {
  constructor(
    private readonly prisma: PrismaClientLike,
    private readonly redis: Redis,
    private readonly realtime: Realtime,
    private readonly orderProducer: QueueProducer,
    private readonly ticketProducer: QueueProducer,
    private readonly notifications: NotificationsService
  ) {}

  async create(input: CreateOrderInput): Promise<unknown> {
    const table = await this.prisma.table.findUnique({ where: { id: input.tableId }, select: { id: true } });
    if (!table) throw badRequest('Unknown tableId');

    const menuIds = input.items.map((item) => item.menuId);
    const menuItems = await this.prisma.menu.findMany({ where: { id: { in: menuIds } } });
    if (menuItems.length !== new Set(menuIds).size) throw badRequest('One or more menu items are invalid');

    const items = input.items.map((item) => {
      const menu = menuItems.find((candidate) => candidate.id === item.menuId);
      if (!menu) throw badRequest('Menu item not found');
      const unitPrice = Number(menu.price);
      return {
        menuId: menu.id,
        nameSnapshot: menu.name,
        unitPrice,
        quantity: item.quantity,
        lineTotal: unitPrice * item.quantity
      };
    });
    const total = items.reduce((sum, item) => sum + item.lineTotal, 0);

    const order = await this.prisma.order.create({
      data: {
        tableId: input.tableId,
        userId: input.userId ?? null,
        source: input.source ?? OrderSource.QR,
        total,
        items: { create: items },
        events: { create: [{ toStatus: OrderStatus.PENDING, actorId: input.userId ?? null }] }
      },
      include: { items: true }
    });

    await this.redis.del(`menu:table:${input.tableId}`);
    await this.orderProducer.add('order.confirm', { orderId: order.id }, { jobId: `order:${order.id}:confirm` });
    await this.ticketProducer.add('ticket.create', { orderId: order.id }, { jobId: `ticket:${order.id}` });
    this.realtime.toTable(input.tableId, 'order:new', order);
    this.realtime.toKitchen('order:new', order);
    if (input.userId) {
      await this.notifications.create({
        userId: input.userId,
        type: NotificationType.ORDER,
        title: 'Order placed',
        body: `Order ${order.id} was placed.`,
        data: { orderId: order.id }
      });
    }
    return order;
  }

  async list(filters: { tableId?: string; status?: OrderStatus }): Promise<unknown[]> {
    return this.prisma.order.findMany({
      where: {
        tableId: filters.tableId,
        status: filters.status,
        assignedToId: undefined
      },
      include: { items: true },
      orderBy: { createdAt: 'desc' }
    });
  }

  async listForTable(tableId: string): Promise<unknown[]> {
    return this.prisma.order.findMany({ where: { tableId }, include: { items: true }, orderBy: { createdAt: 'desc' } });
  }

  async getById(id: string): Promise<unknown> {
    const order = await this.prisma.order.findUnique({ where: { id }, include: { items: true, events: true } });
    if (!order) throw notFound('Order not found');
    return order;
  }

  async transition(id: string, to: OrderStatus, actorId: string | null): Promise<unknown> {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) throw notFound('Order not found');
    assertLegalTransition(order.status, to);

    const updated = await this.prisma.order.update({
      where: { id },
      data: {
        status: to,
        events: { create: { fromStatus: order.status, toStatus: to, actorId } }
      },
      include: { items: true }
    });

    await this.redis.set(`order:status:${id}`, to, 'EX', 3600);
    this.realtime.toTable(order.tableId, 'order:status:updated', { orderId: id, status: to });
    this.realtime.toKitchen('order:status:updated', { orderId: id, status: to });
    return updated;
  }

  async assign(id: string, waiterId: string): Promise<unknown> {
    return this.prisma.order.update({ where: { id }, data: { assignedToId: waiterId }, include: { items: true } });
  }

  async listForWaiter(): Promise<unknown[]> {
    return this.prisma.order.findMany({
      where: { status: { in: [OrderStatus.CONFIRMED, OrderStatus.PREPARING, OrderStatus.READY] } },
      include: { items: true },
      orderBy: { createdAt: 'asc' }
    });
  }

  async listForChef(): Promise<unknown[]> {
    return this.prisma.order.findMany({
      where: { status: { in: [OrderStatus.CONFIRMED, OrderStatus.PREPARING] } },
      include: { items: true },
      orderBy: { createdAt: 'asc' }
    });
  }
}

interface CreateOrderInput {
  tableId: string;
  items: Array<{ menuId: string; quantity: number }>;
  userId?: string | null;
  source?: OrderSource;
}

type PrismaClientLike = Pick<import('@prisma/client').PrismaClient, 'order' | 'menu' | 'table'>;

export type OrdersServiceContext = Context;
```

#### `apps/api/src/routes/auth.ts`
Purpose: Exposes registration, login, refresh, logout, and current-user endpoints.

```ts
import { Router } from 'express';
import { Role } from '@prisma/client';
import { z } from 'zod';
import { env } from '../config/env';
import type { Context } from '../context';
import { asyncHandler } from '../lib/async-handler';
import { unauthorized } from '../lib/errors';
import { validate } from '../lib/validate';
import { requireAuth } from '../middleware/auth';

const email = z.string().email();
const password = z.string().min(8).max(128);

const cookieOptions = {
  httpOnly: true,
  sameSite: env.COOKIE_SAMESITE,
  secure: env.COOKIE_SECURE,
  path: '/'
};

function setAuthCookies(res: import('express').Response, accessToken: string, refreshToken: string): void {
  res.cookie('access_token', accessToken, { ...cookieOptions, maxAge: 15 * 60 * 1000 });
  res.cookie('refresh_token', refreshToken, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });
}

export function createAuthRouter(ctx: Context): Router {
  const router = Router();

  router.post(
    '/auth/register',
    validate({
      body: z.object({
        email,
        password,
        name: z.string().min(1).max(120),
        role: z.literal(Role.CUSTOMER).optional(),
        tableId: z.string().uuid().nullable().optional()
      })
    }),
    asyncHandler(async (req, res) => {
      const result = await ctx.auth.register({ ...req.body, role: Role.CUSTOMER });
      setAuthCookies(res, result.accessToken, result.refreshToken);
      res.status(201).json(result);
    })
  );

  router.post(
    '/auth/login',
    validate({ body: z.object({ email, password }) }),
    asyncHandler(async (req, res) => {
      const result = await ctx.auth.login(req.body);
      setAuthCookies(res, result.accessToken, result.refreshToken);
      res.json(result);
    })
  );

  router.post(
    '/auth/refresh',
    validate({ body: z.object({ refreshToken: z.string().min(1).optional() }).optional() }),
    asyncHandler(async (req, res) => {
      const cookies = req.cookies as Record<string, string | undefined>;
      const refreshToken = req.body?.refreshToken ?? cookies.refresh_token;
      if (!refreshToken) throw unauthorized('Refresh token required');
      const result = await ctx.auth.refresh(refreshToken);
      setAuthCookies(res, result.accessToken, result.refreshToken);
      res.json(result);
    })
  );

  router.post(
    '/auth/logout',
    asyncHandler(async (req, res) => {
      const cookies = req.cookies as Record<string, string | undefined>;
      await ctx.auth.logout(cookies.refresh_token);
      res.clearCookie('access_token', cookieOptions);
      res.clearCookie('refresh_token', cookieOptions);
      res.json({ ok: true });
    })
  );

  router.get(
    '/auth/me',
    requireAuth,
    asyncHandler(async (req, res) => {
      res.json({ user: req.user });
    })
  );

  return router;
}
```

#### `apps/api/src/routes/users.ts`
Purpose: Exposes current-user and user-by-id endpoints.

```ts
import { Router } from 'express';
import { z } from 'zod';
import type { Context } from '../context';
import { asyncHandler } from '../lib/async-handler';
import { validate } from '../lib/validate';
import { requireAuth } from '../middleware/auth';

export function createUsersRouter(ctx: Context): Router {
  const router = Router();

  router.use(requireAuth);

  router.get(
    '/users/me',
    asyncHandler(async (req, res) => {
      res.json(await ctx.users.getById(req.user!.id));
    })
  );

  router.get(
    '/users/:id',
    validate({ params: z.object({ id: z.string().uuid() }) }),
    asyncHandler(async (req, res) => {
      res.json(await ctx.users.getById(req.params.id));
    })
  );

  return router;
}
```

#### `apps/api/src/routes/qr.ts`
Purpose: Serves the public QR payload for a table.

```ts
import { Router } from 'express';
import QRCode from 'qrcode';
import { z } from 'zod';
import type { Context } from '../context';
import { asyncHandler } from '../lib/async-handler';
import { notFound } from '../lib/errors';
import { validate } from '../lib/validate';

export function createQrRouter(ctx: Context): Router {
  const router = Router();

  router.get(
    '/qr/:tableId',
    validate({ params: z.object({ tableId: z.string().uuid() }) }),
    asyncHandler(async (req, res) => {
      const table = await ctx.prisma.table.findUnique({
        where: { id: req.params.tableId },
        include: { qrSessions: { where: { status: 'ACTIVE' }, orderBy: { expiresAt: 'desc' }, take: 1 } }
      });
      if (!table) throw notFound('Table not found');

      const session = table.qrSessions[0];
      const target = `${process.env.WEB_URL ?? 'http://localhost:3000'}/menu?tableId=${table.id}${session ? `&token=${session.token}` : ''}`;
      const dataUrl = await QRCode.toDataURL(target, { width: 320, margin: 1 });

      res.json({
        tableId: table.id,
        tableNumber: table.number,
        qrCodeUrl: table.qrCodeUrl,
        target,
        dataUrl,
        token: session?.token ?? null,
        expiresAt: session?.expiresAt ?? null
      });
    })
  );

  return router;
}
```

#### `apps/api/src/routes/tables.ts`
Purpose: Lists tables and lets staff update table status.

```ts
import { Router } from 'express';
import { Role, TableStatus } from '@prisma/client';
import { z } from 'zod';
import type { Context } from '../context';
import { asyncHandler } from '../lib/async-handler';
import { validate } from '../lib/validate';
import { requireAuth, requireRoles } from '../middleware/auth';

export function createTablesRouter(ctx: Context): Router {
  const router = Router();

  router.get(
    '/tables',
    requireAuth,
    asyncHandler(async (_req, res) => {
      res.json(await ctx.tables.list());
    })
  );

  router.patch(
    '/tables/:id/status',
    requireAuth,
    requireRoles(Role.WAITER, Role.CHEF),
    validate({
      params: z.object({ id: z.string().uuid() }),
      body: z.object({ status: z.nativeEnum(TableStatus) })
    }),
    asyncHandler(async (req, res) => {
      res.json(await ctx.tables.updateStatus(req.params.id, req.body.status));
    })
  );

  return router;
}
```

#### `apps/api/src/routes/menu.ts`
Purpose: Serves public menus and lets staff manage menu items.

```ts
import { Router } from 'express';
import { MenuCategory, Role } from '@prisma/client';
import { z } from 'zod';
import type { Context } from '../context';
import { asyncHandler } from '../lib/async-handler';
import { validate } from '../lib/validate';
import { requireAuth, requireRoles } from '../middleware/auth';

const menuSchema = z.object({
  name: z.string().min(1).max(160),
  description: z.string().max(500),
  price: z.number().nonnegative(),
  category: z.nativeEnum(MenuCategory),
  available: z.boolean().optional(),
  imageUrl: z.string().url().nullable().optional()
});

export function createMenuRouter(ctx: Context): Router {
  const router = Router();

  router.get(
    '/menu/:tableId',
    validate({ params: z.object({ tableId: z.string().uuid() }) }),
    asyncHandler(async (req, res) => {
      res.json(await ctx.menu.listPublic(req.params.tableId));
    })
  );

  router.get(
    '/menu',
    requireAuth,
    asyncHandler(async (_req, res) => {
      res.json(await ctx.menu.listAll());
    })
  );

  router.post(
    '/menu',
    requireAuth,
    requireRoles(Role.WAITER, Role.CHEF),
    validate({ body: menuSchema }),
    asyncHandler(async (req, res) => {
      res.status(201).json(await ctx.menu.create(req.body));
    })
  );

  router.patch(
    '/menu/:id',
    requireAuth,
    requireRoles(Role.WAITER, Role.CHEF),
    validate({ params: z.object({ id: z.string().uuid() }), body: menuSchema.partial() }),
    asyncHandler(async (req, res) => {
      res.json(await ctx.menu.update(req.params.id, req.body));
    })
  );

  router.delete(
    '/menu/:id',
    requireAuth,
    requireRoles(Role.WAITER, Role.CHEF),
    validate({ params: z.object({ id: z.string().uuid() }) }),
    asyncHandler(async (req, res) => {
      await ctx.menu.remove(req.params.id);
      res.json({ ok: true });
    })
  );

  return router;
}
```

#### `apps/api/src/routes/orders.ts`
Purpose: Places orders and manages order status.

```ts
import { Router } from 'express';
import { OrderSource, OrderStatus, Role } from '@prisma/client';
import { z } from 'zod';
import type { Context } from '../context';
import { asyncHandler } from '../lib/async-handler';
import { validate } from '../lib/validate';
import { requireAuth, requireRoles } from '../middleware/auth';

export function createOrdersRouter(ctx: Context): Router {
  const router = Router();

  router.use(requireAuth);

  router.post(
    '/orders',
    validate({
      body: z.object({
        tableId: z.string().uuid(),
        source: z.nativeEnum(OrderSource).optional(),
        items: z.array(z.object({ menuId: z.string().uuid(), quantity: z.number().int().positive() })).min(1)
      })
    }),
    asyncHandler(async (req, res) => {
      res.status(201).json(await ctx.orders.create({ ...req.body, userId: req.user!.id }));
    })
  );

  router.get(
    '/orders',
    validate({ query: z.object({ tableId: z.string().uuid().optional(), status: z.nativeEnum(OrderStatus).optional() }) }),
    asyncHandler(async (req, res) => {
      res.json(await ctx.orders.list(req.query));
    })
  );

  router.get(
    '/orders/table/:tableId',
    validate({ params: z.object({ tableId: z.string().uuid() }) }),
    asyncHandler(async (req, res) => {
      res.json(await ctx.orders.listForTable(req.params.tableId));
    })
  );

  router.get(
    '/orders/:id',
    validate({ params: z.object({ id: z.string().uuid() }) }),
    asyncHandler(async (req, res) => {
      res.json(await ctx.orders.getById(req.params.id));
    })
  );

  router.patch(
    '/orders/:id/status',
    requireRoles(Role.WAITER, Role.CHEF),
    validate({
      params: z.object({ id: z.string().uuid() }),
      body: z.object({ status: z.nativeEnum(OrderStatus) })
    }),
    asyncHandler(async (req, res) => {
      res.json(await ctx.orders.transition(req.params.id, req.body.status, req.user!.id));
    })
  );

  return router;
}
```

### Commands after Phase 3 files

Workdir: `API`

```powershell
npm run prisma:generate
npm run lint
npx tsc --noEmit
npm run dev
```

Keep the dev server running, then open a second terminal for these smoke checks:

```powershell
$base = 'http://localhost:3001/api/v1'
$login = Invoke-RestMethod -Method Post -Uri "$base/auth/login" -ContentType 'application/json' -Body '{"email":"customer@example.com","password":"Password123!"}'
$headers = @{ Authorization = "Bearer $($login.accessToken)" }
Invoke-RestMethod -Headers $headers -Uri "$base/auth/me"
$tables = Invoke-RestMethod -Headers $headers -Uri "$base/tables"
$tableId = $tables[0].id
$menu = Invoke-RestMethod -Uri "$base/menu/$tableId"
$orderBody = @{ tableId = $tableId; items = @(@{ menuId = $menu[0].id; quantity = 1 }) } | ConvertTo-Json -Depth 5
Invoke-RestMethod -Method Post -Headers $headers -Uri "$base/orders" -ContentType 'application/json' -Body $orderBody
```

The seeded login password is `Password123!`. The order result is expected because Phase 4 adds the worker that produces kitchen tickets.

## Phase 4 — queues, realtime, staff, call-waiter, notifications, health

#### `apps/api/src/queues/constants.ts`
Purpose: Names queues, jobs, and dead-letter queues.

```ts
export const QUEUE_NAMES = {
  orderPlacement: 'order-placement',
  kitchenTicket: 'kitchen-ticket',
  rewardCalculation: 'reward-calculation'
} as const;

export const DEAD_LETTER_SUFFIX = ':dead-letter';

export const JOB_NAMES = {
  confirmOrder: 'order.confirm',
  createTicket: 'ticket.create',
  calculateReward: 'reward.calculate'
} as const;
```

#### `apps/api/src/queues/producers.ts`
Purpose: Adds idempotent jobs with retries and exponential backoff.

```ts
import { Queue } from 'bullmq';
import { redis } from '../lib/redis';
import { DEAD_LETTER_SUFFIX } from './constants';

export class QueueProducer {
  private readonly queue: Queue;

  constructor(private readonly name: string) {
    this.queue = new Queue(name, { connection: redis as any });
  }

  async add(name: string, data: unknown, options: { jobId?: string; attempts?: number } = {}): Promise<string | undefined> {
    const job = await this.queue.add(name, data, {
      jobId: options.jobId,
      attempts: options.attempts ?? 3,
      backoff: { type: 'exponential', delay: 1000 },
      removeOnComplete: 1000,
      removeOnFail: 5000
    });
    return job.id;
  }

  async deadLetter(jobId: string | undefined, name: string, data: unknown, error: unknown): Promise<void> {
    const queue = new Queue(`${this.name}${DEAD_LETTER_SUFFIX}`, { connection: redis as any });
    await queue.add(
      'failed',
      { jobId, name, data, error: error instanceof Error ? error.message : String(error) },
      { jobId: `dlq:${this.name}:${jobId ?? 'unknown'}` }
    );
    await queue.close();
  }

  async close(): Promise<void> {
    await this.queue.close();
  }
}
```

#### `apps/api/src/queues/workers.ts`
Purpose: Runs order, ticket, and reward workers with dead-letter handling.

```ts
import { Job, Worker } from 'bullmq';
import type { Context } from '../context';
import { computeRewardPoints } from '../domain/reward-formula';
import { JOB_NAMES, QUEUE_NAMES } from './constants';

const workers: Worker[] = [];

function handleFailure(ctx: Context, producerKey: 'orderProducer' | 'ticketProducer' | 'rewardProducer') {
  return async (job: Job | undefined, error: Error): Promise<void> => {
    if (!job) return;
    const producer = ctx[producerKey];
    await producer.deadLetter(job.id, job.name, job.data, error);
  };
}

export async function startWorkers(ctx: Context): Promise<void> {
  const orderWorker = new Worker(
    QUEUE_NAMES.orderPlacement,
    async (job) => {
      if (job.name !== JOB_NAMES.confirmOrder) return;
      const { orderId } = job.data as { orderId: string };
      await ctx.orders.transition(orderId, 'CONFIRMED', null);
    },
    { connection: ctx.redis as any }
  );

  const ticketWorker = new Worker(
    QUEUE_NAMES.kitchenTicket,
    async (job) => {
      if (job.name !== JOB_NAMES.createTicket) return;
      ctx.realtime.toKitchen('ticket:new', job.data);
    },
    { connection: ctx.redis as any }
  );

  const rewardWorker = new Worker(
    QUEUE_NAMES.rewardCalculation,
    async (job) => {
      if (job.name !== JOB_NAMES.calculateReward) return;
      const data = job.data as {
        sessionId: string;
        userId: string;
        type: 'TIC_TAC_TOE' | 'MEMORY' | 'TRIVIA' | 'WORD_SCRAMBLE';
        score: number;
        wrongAnswers: number;
        durationMs: number;
        won: boolean;
        idempotencyKey: string;
      };
      const points = computeRewardPoints(data);
      await ctx.rewards.credit(data.sessionId, data.userId, points, data.idempotencyKey);
    },
    { connection: ctx.redis as any }
  );

  orderWorker.on('failed', handleFailure(ctx, 'orderProducer'));
  ticketWorker.on('failed', handleFailure(ctx, 'ticketProducer'));
  rewardWorker.on('failed', handleFailure(ctx, 'rewardProducer'));

  workers.push(orderWorker, ticketWorker, rewardWorker);
}

export async function stopWorkers(): Promise<void> {
  await Promise.all(workers.splice(0).map((worker) => worker.close()));
}
```

#### `apps/api/src/realtime.ts`
Purpose: Handles Socket.IO authentication, rooms, realtime events, and game moves.

```ts
import type { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import type Redis from 'ioredis';
import { Role } from '@prisma/client';
import type { Context } from './context';
import { verifyAccessToken } from './lib/jwt';

interface SocketUser {
  id: string;
  role: Role;
  tableId?: string | null;
}

export class Realtime {
  private io?: Server;
  private ctx?: Context;

  constructor(private readonly data: Redis, private readonly pub: Redis, private readonly sub: Redis) {}

  setContext(ctx: Context): void {
    this.ctx = ctx;
  }

  attach(server: HttpServer): Server {
    const io = new Server(server, {
      cors: { origin: process.env.CORS_ORIGIN ?? 'http://localhost:3000', credentials: true }
    });
    io.adapter(createAdapter(this.pub, this.sub));

    io.use((socket, next) => {
      try {
        const token = socket.handshake.auth.token as string | undefined;
        if (!token) throw new Error('Missing token');
        const payload = verifyAccessToken(token);
        socket.data.user = { id: payload.sub, role: payload.role, tableId: payload.tableId } satisfies SocketUser;
        next();
      } catch {
        next(new Error('Unauthorized'));
      }
    });

    io.on('connection', (socket: Socket) => {
      const user = socket.data.user as SocketUser;
      if (user.tableId) void socket.join(`table:${user.tableId}`);
      void socket.join(`customer:${user.id}`);
      if (user.role === Role.WAITER || user.role === Role.CHEF) {
        void socket.join('kitchen');
        void socket.join(`waiter:${user.id}`);
      }

      socket.on('game:move', async (payload: unknown, ack?: (response: unknown) => void) => {
        if (!this.ctx) {
          ack?.({ ok: false, error: 'Realtime context unavailable' });
          return;
        }
        try {
          const result = await this.ctx.games.move(payload, user.id);
          ack?.({ ok: true, result });
        } catch (error) {
          ack?.({ ok: false, error: error instanceof Error ? error.message : 'Move failed' });
        }
      });
    });

    this.io = io;
    return io;
  }

  toTable(tableId: string, event: string, payload: unknown): void {
    this.io?.to(`table:${tableId}`).emit(event, payload);
  }

  toKitchen(event: string, payload: unknown): void {
    this.io?.to('kitchen').emit(event, payload);
  }

  toCustomer(userId: string, event: string, payload: unknown): void {
    this.io?.to(`customer:${userId}`).emit(event, payload);
  }

  toWaiter(waiterId: string, event: string, payload: unknown): void {
    this.io?.to(`waiter:${waiterId}`).emit(event, payload);
  }

  emit(event: string, payload: unknown): void {
    this.io?.emit(event, payload);
  }

  close(): void {
    this.io?.close();
  }
}
```

#### `apps/api/src/routes/call-waiter.ts`
Purpose: Creates waiter calls and alerts staff.

```ts
import { Router } from 'express';
import { NotificationType, Role } from '@prisma/client';
import { z } from 'zod';
import type { Context } from '../context';
import { asyncHandler } from '../lib/async-handler';
import { validate } from '../lib/validate';
import { requireAuth } from '../middleware/auth';

export function createCallWaiterRouter(ctx: Context): Router {
  const router = Router();

  router.post(
    '/call-waiter',
    requireAuth,
    validate({ body: z.object({ tableId: z.string().uuid(), note: z.string().max(300).optional() }) }),
    asyncHandler(async (req, res) => {
      const call = await ctx.prisma.callWaiter.create({
        data: {
          tableId: req.body.tableId,
          userId: req.user!.id,
          note: req.body.note ?? null
        }
      });

      ctx.realtime.toKitchen('call:waiter', call);

      const waiters = await ctx.prisma.user.findMany({ where: { role: Role.WAITER }, select: { id: true } });
      await Promise.all(
        waiters.map((waiter) =>
          ctx.notifications.create({
            userId: waiter.id,
            type: NotificationType.CALL_WAITER,
            title: 'Waiter requested',
            body: `Table ${req.body.tableId} requested assistance.`,
            data: { callWaiterId: call.id, tableId: req.body.tableId }
          })
        )
      );

      res.status(201).json(call);
    })
  );

  return router;
}
```

#### `apps/api/src/routes/waiter.ts`
Purpose: Exposes waiter queue, assignment, and delivery endpoints.

```ts
import { Router } from 'express';
import { OrderStatus, Role } from '@prisma/client';
import { z } from 'zod';
import type { Context } from '../context';
import { asyncHandler } from '../lib/async-handler';
import { notFound } from '../lib/errors';
import { validate } from '../lib/validate';
import { requireAuth, requireRoles } from '../middleware/auth';

export function createWaiterRouter(ctx: Context): Router {
  const router = Router();

  router.use(requireAuth, requireRoles(Role.WAITER));

  router.get(
    '/waiter/orders',
    asyncHandler(async (_req, res) => {
      res.json(await ctx.orders.listForWaiter());
    })
  );

  router.post(
    '/waiter/orders/:id/assign',
    validate({ params: z.object({ id: z.string().uuid() }) }),
    asyncHandler(async (req, res) => {
      const order = await ctx.prisma.order.findUnique({ where: { id: req.params.id }, select: { id: true } });
      if (!order) throw notFound('Order not found');
      res.json(await ctx.orders.assign(order.id, req.user!.id));
    })
  );

  router.post(
    '/waiter/orders/:id/deliver',
    validate({ params: z.object({ id: z.string().uuid() }) }),
    asyncHandler(async (req, res) => {
      res.json(await ctx.orders.transition(req.params.id, OrderStatus.SERVED, req.user!.id));
    })
  );

  return router;
}
```

#### `apps/api/src/routes/chef.ts`
Purpose: Exposes kitchen ticket list and status endpoints.

```ts
import { Router } from 'express';
import { OrderStatus, Role } from '@prisma/client';
import { z } from 'zod';
import type { Context } from '../context';
import { asyncHandler } from '../lib/async-handler';
import { conflict, notFound } from '../lib/errors';
import { validate } from '../lib/validate';
import { requireAuth, requireRoles } from '../middleware/auth';

export function createChefRouter(ctx: Context): Router {
  const router = Router();

  router.use(requireAuth, requireRoles(Role.CHEF));

  router.get(
    '/chef/tickets',
    asyncHandler(async (_req, res) => {
      res.json(await ctx.orders.listForChef());
    })
  );

  router.patch(
    '/chef/orders/:id/status',
    validate({
      params: z.object({ id: z.string().uuid() }),
      body: z.object({ status: z.enum([OrderStatus.CONFIRMED, OrderStatus.PREPARING, OrderStatus.READY]) })
    }),
    asyncHandler(async (req, res) => {
      res.json(await ctx.orders.transition(req.params.id, req.body.status, req.user!.id));
    })
  );

  router.post(
    '/chef/orders/:id/complete',
    validate({ params: z.object({ id: z.string().uuid() }) }),
    asyncHandler(async (req, res) => {
      const order = await ctx.prisma.order.findUnique({ where: { id: req.params.id } });
      if (!order) throw notFound('Order not found');
      if (order.status !== OrderStatus.PREPARING) throw conflict('Only preparing orders can be completed');
      res.json(await ctx.orders.transition(order.id, OrderStatus.READY, req.user!.id));
    })
  );

  return router;
}
```

#### `apps/api/src/routes/notifications.ts`
Purpose: Lists notifications and marks them read.

```ts
import { Router } from 'express';
import { z } from 'zod';
import type { Context } from '../context';
import { asyncHandler } from '../lib/async-handler';
import { validate } from '../lib/validate';
import { requireAuth } from '../middleware/auth';

export function createNotificationsRouter(ctx: Context): Router {
  const router = Router();

  router.use(requireAuth);

  router.get(
    '/notifications',
    asyncHandler(async (req, res) => {
      res.json(await ctx.notifications.list(req.user!.id));
    })
  );

  router.patch(
    '/notifications/:id/read',
    validate({ params: z.object({ id: z.string().uuid() }) }),
    asyncHandler(async (req, res) => {
      res.json(await ctx.notifications.markRead(req.params.id, req.user!.id));
    })
  );

  return router;
}
```

#### `apps/api/src/routes/health.ts`
Purpose: Reports API, database, and Redis health.

```ts
import { Router } from 'express';
import type { Context } from '../context';
import { asyncHandler } from '../lib/async-handler';

export function createHealthRouter(ctx: Context): Router {
  const router = Router();

  router.get(
    '/health',
    asyncHandler(async (_req, res) => {
      await ctx.prisma.$queryRaw`SELECT 1`;
      const redis = await ctx.redis.ping();
      res.json({ status: 'ok', database: 'ok', redis, timestamp: new Date().toISOString() });
    })
  );

  return router;
}
```

### Commands after Phase 4 files

Workdir: `API`

```powershell
npm run prisma:generate
npm run lint
npx tsc --noEmit
npm run dev
```

Keep the dev server running, then open a second terminal for these staff-flow checks:

```powershell
$base = 'http://localhost:3001/api/v1'
$customer = Invoke-RestMethod -Method Post -Uri "$base/auth/login" -ContentType 'application/json' -Body '{"email":"customer@example.com","password":"Password123!"}'
$customerHeaders = @{ Authorization = "Bearer $($customer.accessToken)" }
$tables = Invoke-RestMethod -Headers $customerHeaders -Uri "$base/tables"
$tableId = $tables[0].id
$waiter = Invoke-RestMethod -Method Post -Uri "$base/auth/login" -ContentType 'application/json' -Body '{"email":"waiter@example.com","password":"Password123!"}'
$waiterHeaders = @{ Authorization = "Bearer $($waiter.accessToken)" }
$chef = Invoke-RestMethod -Method Post -Uri "$base/auth/login" -ContentType 'application/json' -Body '{"email":"chef@example.com","password":"Password123!"}'
$chefHeaders = @{ Authorization = "Bearer $($chef.accessToken)" }
Invoke-RestMethod -Headers $waiterHeaders -Uri "$base/waiter/orders"
Invoke-RestMethod -Headers $chefHeaders -Uri "$base/chef/tickets"
$callBody = @{ tableId = $tableId; note = 'Need menus' } | ConvertTo-Json
Invoke-RestMethod -Method Post -Headers $customerHeaders -Uri "$base/call-waiter" -ContentType 'application/json' -Body $callBody
Invoke-RestMethod -Headers $customerHeaders -Uri "$base/notifications"
```

Waiter and chef endpoints should reject the customer token with `403` and accept their own role tokens.

## Phase 5 — games and rewards

#### `apps/api/src/domain/reward-formula.ts`
Purpose: Computes reward points from game results.

```ts
import { GameType } from '@prisma/client';

export interface RewardInput {
  type: GameType;
  score: number;
  wrongAnswers: number;
  durationMs: number;
  won: boolean;
}

export function computeRewardPoints(input: RewardInput): number {
  const minutes = Math.floor(Math.max(0, input.durationMs) / 60_000);
  const speedBonus = Math.min(3, minutes);
  const scoreBonus = Math.floor(Math.max(0, input.score) / 100);
  const penalty = input.type === GameType.TRIVIA || input.type === GameType.WORD_SCRAMBLE ? Math.max(0, input.wrongAnswers) : 0;
  const raw = 10 + (input.won ? 5 : 0) + speedBonus + scoreBonus - penalty;
  return Math.max(0, raw);
}
```

#### `apps/api/src/games/engines.ts`
Purpose: Implements pure state transitions for all four games.

```ts
import { GameType } from '@prisma/client';
import { TRIVIA_QUESTIONS, WORD_SCRAMBLE_ITEMS } from './content';
import { badRequest, conflict } from '../lib/errors';

export type GameState = Record<string, unknown>;

export interface MoveResult {
  state: GameState;
  scoreDelta: number;
  wrongDelta: number;
  completed: boolean;
  won: boolean;
}

interface Move {
  [key: string]: unknown;
}

export function initialState(type: GameType): GameState {
  switch (type) {
    case GameType.TIC_TAC_TOE:
      return { board: Array(9).fill(null), next: 'X' };
    case GameType.MEMORY:
      return {
        cards: [
          { id: 'a1', value: 'A', matched: false },
          { id: 'a2', value: 'A', matched: false },
          { id: 'b1', value: 'B', matched: false },
          { id: 'b2', value: 'B', matched: false },
          { id: 'c1', value: 'C', matched: false },
          { id: 'c2', value: 'C', matched: false }
        ],
        flipped: []
      };
    case GameType.TRIVIA:
      return { questionIndex: 0, answers: {} };
    case GameType.WORD_SCRAMBLE:
      return { currentIndex: 0, answers: {} };
  }
}

export function applyMove(type: GameType, state: GameState, move: Move): MoveResult {
  switch (type) {
    case GameType.TIC_TAC_TOE:
      return ticTacToeMove(state, move);
    case GameType.MEMORY:
      return memoryMove(state, move);
    case GameType.TRIVIA:
      return triviaMove(state, move);
    case GameType.WORD_SCRAMBLE:
      return wordScrambleMove(state, move);
  }
}

function ticTacToeMove(state: GameState, move: Move): MoveResult {
  const board = [...(state.board as Array<string | null>)];
  const index = Number(move.index);
  if (!Number.isInteger(index) || index < 0 || index > 8) throw badRequest('Move index must be 0-8');
  if (board[index] !== null) throw conflict('Cell already occupied');

  board[index] = 'X';
  let scoreDelta = 10;
  let completed = hasWin(board, 'X') || board.every((cell) => cell !== null);
  let won = hasWin(board, 'X');

  if (!completed) {
    const empty = board.map((cell, position) => (cell === null ? position : -1)).filter((position) => position >= 0);
    const cpu = empty[Math.floor(Math.random() * empty.length)];
    if (cpu !== undefined) board[cpu] = 'O';
    completed = hasWin(board, 'O') || board.every((cell) => cell !== null);
    won = hasWin(board, 'X');
    if (won) scoreDelta += 25;
  } else if (won) {
    scoreDelta += 25;
  }

  return { state: { board, next: 'X' }, scoreDelta, wrongDelta: 0, completed, won };
}

function hasWin(board: Array<string | null>, mark: string): boolean {
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ];
  return lines.some((line) => line.every((index) => board[index] === mark));
}

function memoryMove(state: GameState, move: Move): MoveResult {
  const cards = state.cards as Array<{ id: string; value: string; matched: boolean }>;
  const flipped = state.flipped as string[];
  const cardId = String(move.cardId ?? '');
  const card = cards.find((candidate) => candidate.id === cardId);
  if (!card || card.matched || flipped.includes(cardId)) throw badRequest('Invalid memory move');

  const nextFlipped = [...flipped, cardId];
  if (nextFlipped.length === 1) {
    return { state: { cards, flipped: nextFlipped }, scoreDelta: 0, wrongDelta: 0, completed: false, won: false };
  }

  const first = cards.find((candidate) => candidate.id === nextFlipped[0]);
  const matched = first?.value === card.value;
  const nextCards = cards.map((candidate) =>
    matched && nextFlipped.includes(candidate.id) ? { ...candidate, matched: true } : candidate
  );
  const completed = nextCards.every((candidate) => candidate.matched);

  return {
    state: { cards: nextCards, flipped: [] },
    scoreDelta: matched ? 10 : 0,
    wrongDelta: matched ? 0 : 1,
    completed,
    won: completed
  };
}

function triviaMove(state: GameState, move: Move): MoveResult {
  const questionIndex = Number(state.questionIndex ?? 0);
  const question = TRIVIA_QUESTIONS[questionIndex];
  if (!question) throw badRequest('No trivia question available');

  const answers = state.answers as Record<string, number>;
  if (answers[question.id] !== undefined) throw conflict('Question already answered');

  const optionIndex = Number(move.optionIndex);
  if (!Number.isInteger(optionIndex) || optionIndex < 0 || optionIndex >= question.options.length) throw badRequest('Invalid optionIndex');

  const correct = optionIndex === question.answerIndex;
  const nextAnswers = { ...answers, [question.id]: optionIndex };
  const completed = questionIndex + 1 >= TRIVIA_QUESTIONS.length;
  const correctCount = TRIVIA_QUESTIONS.slice(0, questionIndex + 1).filter((item) => nextAnswers[item.id] === item.answerIndex).length;

  return {
    state: { questionIndex: questionIndex + 1, answers: nextAnswers },
    scoreDelta: correct ? 10 : 0,
    wrongDelta: correct ? 0 : 1,
    completed,
    won: completed && correctCount >= Math.ceil(TRIVIA_QUESTIONS.length / 2)
  };
}

function wordScrambleMove(state: GameState, move: Move): MoveResult {
  const currentIndex = Number(state.currentIndex ?? 0);
  const item = WORD_SCRAMBLE_ITEMS[currentIndex];
  if (!item) throw badRequest('No word available');

  const answers = state.answers as Record<string, string>;
  if (answers[item.id] !== undefined) throw conflict('Word already answered');

  const answer = String(move.answer ?? '').trim().toLowerCase();
  if (!answer) throw badRequest('Answer required');

  const correct = answer === item.answer.toLowerCase();
  const nextAnswers = { ...answers, [item.id]: answer };
  const completed = currentIndex + 1 >= WORD_SCRAMBLE_ITEMS.length;
  const correctCount = WORD_SCRAMBLE_ITEMS.slice(0, currentIndex + 1).filter((candidate) => nextAnswers[candidate.id] === candidate.answer).length;

  return {
    state: { currentIndex: currentIndex + 1, answers: nextAnswers },
    scoreDelta: correct ? 10 : 0,
    wrongDelta: correct ? 0 : 1,
    completed,
    won: completed && correctCount >= Math.ceil(WORD_SCRAMBLE_ITEMS.length / 2)
  };
}
```

#### `apps/api/src/services/games.service.ts`
Purpose: Manages game sessions, moves, completion, and reward jobs.

```ts
import { GameStatus, GameType, Prisma } from '@prisma/client';
import type Redis from 'ioredis';
import type { Context } from '../context';
import { badRequest, conflict, notFound } from '../lib/errors';
import type { QueueProducer } from '../queues/producers';
import type { Realtime } from '../realtime';
import { applyMove, GameState, initialState } from '../games/engines';

export class GamesService {
  constructor(
    private readonly prisma: PrismaClientLike,
    private readonly redis: Redis,
    private readonly realtime: Realtime,
    private readonly rewardProducer: QueueProducer
  ) {}

  async start(input: { tableId: string; userId: string; type: GameType }): Promise<unknown> {
    const state = initialState(input.type) as Prisma.InputJsonObject;
    const session = await this.prisma.gameSession.create({
      data: {
        tableId: input.tableId,
        userId: input.userId,
        type: input.type,
        state
      }
    });
    await this.redis.set(`game:${session.id}`, JSON.stringify(session), 'EX', 3600);
    this.realtime.toTable(input.tableId, 'game:started', session);
    return session;
  }

  async get(sessionId: string): Promise<unknown> {
    const cached = await this.redis.get(`game:${sessionId}`);
    if (cached) return JSON.parse(cached);

    const session = await this.prisma.gameSession.findUnique({ where: { id: sessionId } });
    if (!session) throw notFound('Game session not found');
    await this.redis.set(`game:${sessionId}`, JSON.stringify(session), 'EX', 3600);
    return session;
  }

  async move(payload: unknown, userId: string): Promise<unknown> {
    if (!payload || typeof payload !== 'object') throw badRequest('Invalid move payload');
    const { sessionId, move } = payload as { sessionId?: string; move?: Record<string, unknown> };
    if (!sessionId || !move) throw badRequest('sessionId and move are required');

    const current = await this.prisma.gameSession.findUnique({ where: { id: sessionId } });
    if (!current) throw notFound('Game session not found');
    if (current.status !== GameStatus.ACTIVE) throw conflict('Game session is not active');
    if (current.userId !== userId) throw conflict('Game session belongs to another user');

    const result = applyMove(current.type, current.state as GameState, move);
    const moveNo = (await this.prisma.gameMove.count({ where: { sessionId } })) + 1;
    const nextState = { ...result.state, lastWon: result.won } as Prisma.InputJsonObject;

    await this.prisma.gameMove.create({
      data: { sessionId, userId, moveNo, payload: move as Prisma.InputJsonObject }
    });

    const updated = await this.prisma.gameSession.update({
      where: { id: sessionId },
      data: {
        state: nextState,
        score: { increment: result.scoreDelta },
        wrongAnswers: { increment: result.wrongDelta },
        status: result.completed ? GameStatus.COMPLETED : GameStatus.ACTIVE,
        completedAt: result.completed ? new Date() : null
      }
    });

    await this.redis.set(`game:${sessionId}`, JSON.stringify(updated), 'EX', 3600);
    this.realtime.toTable(current.tableId, 'game:score:update', {
      sessionId,
      score: updated.score,
      status: updated.status
    });
    return updated;
  }

  async submit(input: { sessionId: string; userId: string }): Promise<unknown> {
    const session = await this.prisma.gameSession.findUnique({ where: { id: input.sessionId } });
    if (!session) throw notFound('Game session not found');
    if (session.userId !== input.userId) throw conflict('Game session belongs to another user');
    if (session.status === GameStatus.COMPLETED && (session.state as GameState).rewardQueued === true) {
      throw conflict('Reward already queued');
    }

    const completedAt = new Date();
    const durationMs = Math.max(0, completedAt.getTime() - session.startedAt.getTime());
    const state = session.state as GameState;
    const won = state.lastWon === true;

    const updated = await this.prisma.gameSession.update({
      where: { id: session.id },
      data: {
        status: GameStatus.COMPLETED,
        completedAt,
        state: { ...state, rewardQueued: true } as Prisma.InputJsonObject
      }
    });

    const idempotencyKey = `${session.id}:reward`;
    await this.rewardProducer.add(
      'reward.calculate',
      {
        sessionId: session.id,
        userId: session.userId,
        type: session.type,
        score: updated.score,
        wrongAnswers: updated.wrongAnswers,
        durationMs,
        won,
        idempotencyKey
      },
      { jobId: idempotencyKey }
    );

    await this.redis.set(`game:${session.id}`, JSON.stringify(updated), 'EX', 3600);
    return updated;
  }
}

type PrismaClientLike = Pick<
  import('@prisma/client').PrismaClient,
  'gameSession' | 'gameMove'
>;

export type GamesServiceContext = Context;
```

#### `apps/api/src/services/rewards.service.ts`
Purpose: Credits rewards idempotently and redeems available points.

```ts
import { NotificationType, Prisma, RewardStatus } from '@prisma/client';
import type Redis from 'ioredis';
import { notFound } from '../lib/errors';
import type { Realtime } from '../realtime';

export class RewardsService {
  constructor(
    private readonly prisma: PrismaClientLike,
    private readonly redis: Redis,
    private readonly realtime: Realtime
  ) {}

  async list(userId: string): Promise<unknown[]> {
    return this.prisma.reward.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
  }

  async credit(sessionId: string, userId: string, points: number, idempotencyKey: string): Promise<unknown> {
    const claimed = await this.redis.set(`reward:job:${idempotencyKey}`, userId, 'NX', 'EX', 86_400);
    const existing = await this.prisma.reward.findUnique({
      where: { userId_sessionId: { userId, sessionId } }
    });
    if (existing) return existing;
    if (!claimed) return { duplicate: true, sessionId, userId, points };

    const reward = await this.prisma.reward.create({
      data: { userId, sessionId, points, status: RewardStatus.AVAILABLE, reason: 'Game completed' }
    });

    await this.prisma.notification.create({
      data: {
        userId,
        type: NotificationType.REWARD,
        title: 'Reward earned',
        body: `You earned ${points} reward points.`,
        data: { rewardId: reward.id, sessionId }
      }
    });

    await this.redis.del(`rewards:${userId}`);
    this.realtime.toCustomer(userId, 'reward:updated', reward);
    return reward;
  }

  async redeem(userId: string, points?: number): Promise<unknown> {
    const available = await this.prisma.reward.findMany({
      where: { userId, status: RewardStatus.AVAILABLE },
      orderBy: { createdAt: 'asc' }
    });
    if (!available.length) throw notFound('No available rewards');

    let selected = available;
    if (points !== undefined) {
      selected = [];
      let total = 0;
      for (const reward of available) {
        selected.push(reward);
        total += reward.points;
        if (total >= points) break;
      }
    }

    const ids = selected.map((reward) => reward.id);
    const redeemedPoints = selected.reduce((sum, reward) => sum + reward.points, 0);
    await this.prisma.reward.updateMany({
      where: { id: { in: ids } },
      data: { status: RewardStatus.REDEEMED, redeemedAt: new Date() }
    });

    await this.redis.del(`rewards:${userId}`);
    const result = { redeemedRewardIds: ids, redeemedPoints };
    this.realtime.toCustomer(userId, 'reward:updated', result);
    return result;
  }

  async total(userId: string): Promise<number> {
    const cached = await this.redis.get(`rewards:${userId}`);
    if (cached) return Number(cached);
    const aggregate = await this.prisma.reward.aggregate({
      where: { userId, status: RewardStatus.AVAILABLE },
      _sum: { points: true }
    });
    const total = aggregate._sum.points ?? 0;
    await this.redis.set(`rewards:${userId}`, String(total), 'EX', 300);
    return total;
  }
}

type PrismaClientLike = Pick<import('@prisma/client').PrismaClient, 'reward' | 'notification'>;
```

#### `apps/api/src/routes/games.ts`
Purpose: Starts games, submits moves, completes sessions, and reads sessions.

```ts
import { Router } from 'express';
import { GameType } from '@prisma/client';
import { z } from 'zod';
import type { Context } from '../context';
import { asyncHandler } from '../lib/async-handler';
import { validate } from '../lib/validate';
import { requireAuth } from '../middleware/auth';

export function createGamesRouter(ctx: Context): Router {
  const router = Router();

  router.use(requireAuth);

  router.post(
    '/games/start',
    validate({
      body: z.object({ tableId: z.string().uuid(), type: z.nativeEnum(GameType) })
    }),
    asyncHandler(async (req, res) => {
      res.status(201).json(await ctx.games.start({ ...req.body, userId: req.user!.id }));
    })
  );

  router.post(
    '/games/move',
    validate({
      body: z.object({
        sessionId: z.string().uuid(),
        move: z.record(z.unknown())
      })
    }),
    asyncHandler(async (req, res) => {
      res.json(await ctx.games.move(req.body, req.user!.id));
    })
  );

  router.post(
    '/games/submit',
    validate({ body: z.object({ sessionId: z.string().uuid() }) }),
    asyncHandler(async (req, res) => {
      res.json(await ctx.games.submit({ sessionId: req.body.sessionId, userId: req.user!.id }));
    })
  );

  router.get(
    '/games/:sessionId',
    validate({ params: z.object({ sessionId: z.string().uuid() }) }),
    asyncHandler(async (req, res) => {
      res.json(await ctx.games.get(req.params.sessionId));
    })
  );

  return router;
}
```

#### `apps/api/src/routes/rewards.ts`
Purpose: Lists reward points and redeems available rewards.

```ts
import { Router } from 'express';
import { Role } from '@prisma/client';
import { z } from 'zod';
import type { Context } from '../context';
import { asyncHandler } from '../lib/async-handler';
import { forbidden } from '../lib/errors';
import { validate } from '../lib/validate';
import { requireAuth, requireRoles } from '../middleware/auth';

export function createRewardsRouter(ctx: Context): Router {
  const router = Router();

  router.use(requireAuth);

  router.get(
    '/rewards/:userId',
    validate({ params: z.object({ userId: z.string().uuid() }) }),
    asyncHandler(async (req, res) => {
      requireOwnerOrStaff(req.user!.id, req.params.userId, req.user!.role);
      res.json({ total: await ctx.rewards.total(req.params.userId), rewards: await ctx.rewards.list(req.params.userId) });
    })
  );

  router.post(
    '/rewards/:userId/redeem',
    validate({
      params: z.object({ userId: z.string().uuid() }),
      body: z.object({ points: z.number().int().positive().optional() }).optional()
    }),
    asyncHandler(async (req, res) => {
      requireOwnerOrStaff(req.user!.id, req.params.userId, req.user!.role);
      res.json(await ctx.rewards.redeem(req.params.userId, req.body?.points));
    })
  );

  return router;
}

function requireOwnerOrStaff(userId: string, targetUserId: string, role: Role): void {
  if (userId !== targetUserId && role !== Role.WAITER && role !== Role.CHEF) throw forbidden();
}
```

### Commands after Phase 5 files

Workdir: `API`

```powershell
npm run prisma:generate
npm run lint
npx tsc --noEmit
npm run dev
```

Keep the dev server running, then open a second terminal for game and reward checks:

```powershell
$base = 'http://localhost:3001/api/v1'
$customer = Invoke-RestMethod -Method Post -Uri "$base/auth/login" -ContentType 'application/json' -Body '{"email":"customer@example.com","password":"Password123!"}'
$headers = @{ Authorization = "Bearer $($customer.accessToken)" }
$tables = Invoke-RestMethod -Headers $headers -Uri "$base/tables"
$tableId = $tables[0].id
$gameBody = @{ tableId = $tableId; type = 'TIC_TAC_TOE' } | ConvertTo-Json
$game = Invoke-RestMethod -Method Post -Headers $headers -Uri "$base/games/start" -ContentType 'application/json' -Body $gameBody
Invoke-RestMethod -Headers $headers -Uri "$base/games/$($game.id)"
$submitBody = @{ sessionId = $game.id } | ConvertTo-Json
Invoke-RestMethod -Method Post -Headers $headers -Uri "$base/games/submit" -ContentType 'application/json' -Body $submitBody
Invoke-RestMethod -Headers $headers -Uri "$base/rewards/$($customer.user.id)"
```

The reward may appear a moment after `games/submit` because it is calculated by a worker.

## Phase 6 — tests, CI and verification

#### `apps/api/test/order-state.test.ts`
Purpose: Checks the legal order transition graph.

```ts
import { OrderStatus } from '@prisma/client';
import { ALLOWED_TRANSITIONS, assertLegalTransition, canTransition, ORDER_FLOW } from '../src/domain/order-state';

describe('order state', () => {
  test('exposes the full happy path', () => {
    expect(ORDER_FLOW).toEqual([
      OrderStatus.PENDING,
      OrderStatus.CONFIRMED,
      OrderStatus.PREPARING,
      OrderStatus.READY,
      OrderStatus.SERVED
    ]);
  });

  test('allows only adjacent transitions', () => {
    expect(canTransition(OrderStatus.PENDING, OrderStatus.CONFIRMED)).toBe(true);
    expect(canTransition(OrderStatus.PENDING, OrderStatus.READY)).toBe(false);
    expect(ALLOWED_TRANSITIONS[OrderStatus.SERVED]).toEqual([]);
  });

  test('rejects illegal transitions', () => {
    expect(() => assertLegalTransition(OrderStatus.SERVED, OrderStatus.PENDING)).toThrow('Cannot transition');
  });
});
```

#### `apps/api/test/reward-formula.test.ts`
Purpose: Checks reward points including penalties and clamping.

```ts
import { GameType } from '@prisma/client';
import { computeRewardPoints } from '../src/domain/reward-formula';

describe('computeRewardPoints', () => {
  test('awards base, win, speed, and score bonuses', () => {
    expect(
      computeRewardPoints({
        type: GameType.MEMORY,
        score: 250,
        wrongAnswers: 2,
        durationMs: 150_000,
        won: true
      })
    ).toBe(22);
  });

  test('subtracts wrong answers only for knowledge games', () => {
    const input = {
      type: GameType.TRIVIA,
      score: 100,
      wrongAnswers: 3,
      durationMs: 30_000,
      won: false
    };
    expect(computeRewardPoints(input)).toBe(10);
  });

  test('never returns negative points', () => {
    expect(
      computeRewardPoints({
        type: GameType.WORD_SCRAMBLE,
        score: 0,
        wrongAnswers: 100,
        durationMs: 0,
        won: false
      })
    ).toBe(0);
  });
});
```

#### `apps/api/test/games.service.test.ts`
Purpose: Checks game start and move service behavior with small mocks.

```ts
import { GameStatus, GameType } from '@prisma/client';
import { GamesService } from '../src/services/games.service';

function makeService() {
  const session = {
    id: '11111111-1111-4111-8111-111111111111',
    tableId: '22222222-2222-4222-8222-222222222222',
    userId: '33333333-3333-4333-8333-333333333333',
    type: GameType.TIC_TAC_TOE,
    status: GameStatus.ACTIVE,
    score: 0,
    wrongAnswers: 0,
    state: { board: Array(9).fill(null) },
    startedAt: new Date(),
    completedAt: null
  };

  const prisma = {
    gameSession: {
      create: jest.fn().mockResolvedValue(session),
      findUnique: jest.fn().mockResolvedValue(session),
      update: jest.fn().mockImplementation(({ data }) => Promise.resolve({ ...session, ...data, score: session.score + (data.score?.increment ?? 0) }))
    },
    gameMove: {
      count: jest.fn().mockResolvedValue(0),
      create: jest.fn().mockResolvedValue({ id: 'move' })
    }
  };

  const redis = {
    get: jest.fn().mockResolvedValue(null),
    set: jest.fn().mockResolvedValue('OK')
  };

  const realtime = {
    toTable: jest.fn(),
    toCustomer: jest.fn(),
    toKitchen: jest.fn(),
    toWaiter: jest.fn(),
    emit: jest.fn()
  };

  const rewardProducer = { add: jest.fn().mockResolvedValue('job') };

  const service = new GamesService(
    prisma as never,
    redis as never,
    realtime as never,
    rewardProducer as never
  );

  return { service, prisma, redis, realtime, rewardProducer, session };
}

describe('GamesService', () => {
  test('starts a session with initial state and emits it', async () => {
    const { service, prisma, realtime, session } = makeService();
    const result = await service.start({ tableId: session.tableId, userId: session.userId, type: GameType.TIC_TAC_TOE });
    expect(prisma.gameSession.create).toHaveBeenCalledTimes(1);
    expect(realtime.toTable).toHaveBeenCalledWith(session.tableId, 'game:started', result);
  });

  test('applies a move and increments score', async () => {
    const { service, prisma, session } = makeService();
    const result = await service.move({ sessionId: session.id, move: { index: 0 } }, session.userId);
    expect(prisma.gameMove.create).toHaveBeenCalledTimes(1);
    expect((result as { score: number }).score).toBeGreaterThan(0);
  });

  test('enqueues an idempotent reward on submit', async () => {
    const { service, rewardProducer, session } = makeService();
    await service.submit({ sessionId: session.id, userId: session.userId });
    expect(rewardProducer.add).toHaveBeenCalledWith(
      'reward.calculate',
      expect.objectContaining({ sessionId: session.id, idempotencyKey: `${session.id}:reward` }),
      { jobId: `${session.id}:reward` }
    );
  });
});
```

#### `apps/api/README.md`
Purpose: Documents local setup, architecture, and every HTTP endpoint.

````md
# Restaurant Fun API

Plain TypeScript Express API for the restaurant demo. The full implementation guide is in the repository-root `BACKEND_IMPLEMENTATION.md`.

## Stack

- Node.js 20 and TypeScript strict mode
- Express 4, Prisma, PostgreSQL
- Redis, BullMQ, Socket.IO with Redis adapter
- zod, argon2, jsonwebtoken, Jest, supertest

## Setup

```bash
cd apps/api
npm install
cp .env.example .env
npm run prisma:generate
docker compose up -d postgres redis
npm run prisma:migrate
npm run prisma:seed
npm run dev
```

Swagger UI is available at `http://localhost:3001/docs`.

## Architecture

- `context.ts` constructs Prisma, Redis, realtime, producers, and services.
- Routers receive the context and call service methods through `asyncHandler`.
- `requireAuth` verifies Bearer tokens or the `access_token` cookie and attaches `req.user`.
- Order transitions are centralized in `src/domain/order-state.ts`.
- Background work uses `order-placement`, `kitchen-ticket`, and `reward-calculation` queues.
- Failed jobs are copied to matching `:dead-letter` queues.
- Realtime rooms are `table:{id}`, `kitchen`, `waiter:{id}`, and `customer:{id}`.

## Endpoints

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| POST | `/api/v1/auth/register` | public | Register a customer |
| POST | `/api/v1/auth/login` | public | Log in and receive tokens |
| POST | `/api/v1/auth/refresh` | cookie/body | Rotate refresh token |
| POST | `/api/v1/auth/logout` | authenticated | Clear auth cookies |
| GET | `/api/v1/auth/me` | authenticated | Current auth user |
| GET | `/api/v1/users/me` | authenticated | Current user profile |
| GET | `/api/v1/users/:id` | authenticated | User by id |
| GET | `/api/v1/qr/:tableId` | public | QR payload for a table |
| GET | `/api/v1/tables` | authenticated | List tables |
| PATCH | `/api/v1/tables/:id/status` | staff | Update table status |
| GET | `/api/v1/menu/:tableId` | public | Public menu for a table |
| GET | `/api/v1/menu` | authenticated | All menu items |
| POST | `/api/v1/menu` | staff | Create menu item |
| PATCH | `/api/v1/menu/:id` | staff | Update menu item |
| DELETE | `/api/v1/menu/:id` | staff | Delete menu item |
| POST | `/api/v1/orders` | authenticated | Place an order |
| GET | `/api/v1/orders` | authenticated | List orders |
| GET | `/api/v1/orders/table/:tableId` | authenticated | Orders for a table |
| GET | `/api/v1/orders/:id` | authenticated | Order by id |
| PATCH | `/api/v1/orders/:id/status` | staff | Transition order status |
| POST | `/api/v1/call-waiter` | authenticated | Call a waiter |
| GET | `/api/v1/waiter/orders` | waiter | Waiter queue |
| POST | `/api/v1/waiter/orders/:id/assign` | waiter | Assign an order |
| POST | `/api/v1/waiter/orders/:id/deliver` | waiter | Deliver an order |
| GET | `/api/v1/chef/tickets` | chef | Kitchen tickets |
| PATCH | `/api/v1/chef/orders/:id/status` | chef | Update kitchen status |
| POST | `/api/v1/chef/orders/:id/complete` | chef | Mark a ticket ready |
| POST | `/api/v1/games/start` | authenticated | Start a game session |
| POST | `/api/v1/games/move` | authenticated | Submit a game move |
| POST | `/api/v1/games/submit` | authenticated | Complete and queue reward |
| GET | `/api/v1/games/:sessionId` | authenticated | Game session by id |
| GET | `/api/v1/rewards/:userId` | owner/staff | Rewards for a user |
| POST | `/api/v1/rewards/:userId/redeem` | owner/staff | Redeem reward points |
| GET | `/api/v1/notifications` | authenticated | List notifications |
| PATCH | `/api/v1/notifications/:id/read` | authenticated | Mark notification read |
| GET | `/api/v1/health` | public | Health check |
| GET | `/docs` | public | Swagger UI |
````

#### `.github/workflows/ci.yml`
Purpose: Installs, checks, tests, builds, and builds the Docker image in CI.

```yaml
name: CI

on:
  push:
    branches: ["**"]
  pull_request:

jobs:
  verify:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16-alpine
        env:
          POSTGRES_USER: postgres
          POSTGRES_PASSWORD: postgres
          POSTGRES_DB: restaurant
        ports:
          - 5432:5432
        options: >-
          --health-cmd "pg_isready -U postgres"
          --health-interval 5s
          --health-timeout 5s
          --health-retries 10
      redis:
        image: redis:7-alpine
        ports:
          - 6379:6379
        options: >-
          --health-cmd "redis-cli ping"
          --health-interval 5s
          --health-timeout 5s
          --health-retries 10
    env:
      NODE_ENV: test
      DATABASE_URL: postgresql://postgres:postgres@localhost:5432/restaurant?schema=public
      REDIS_URL: redis://localhost:6379
      JWT_ACCESS_SECRET: ci_access_secret_at_least_32_characters_long
      JWT_REFRESH_SECRET: ci_refresh_secret_at_least_32_characters_long
      JWT_ACCESS_TTL: 15m
      JWT_REFRESH_TTL: 7d
      WEB_URL: http://localhost:3000
      CORS_ORIGIN: http://localhost:3000
      COOKIE_SAMESITE: lax
      COOKIE_SECURE: false
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
          cache-dependency-path: apps/api/package-lock.json
      - name: Install dependencies
        working-directory: apps/api
        run: npm ci
      - name: Generate Prisma Client
        working-directory: apps/api
        run: npm run prisma:generate
      - name: Lint
        working-directory: apps/api
        run: npm run lint
      - name: Typecheck
        working-directory: apps/api
        run: npx tsc --noEmit
      - name: Test
        working-directory: apps/api
        run: npm test
      - name: Build
        working-directory: apps/api
        run: npm run build
      - name: Docker build
        run: docker build -f apps/api/Dockerfile -t restaurant-fun-api:ci .
```

### Commands after Phase 6 files

Workdir: `API`

```powershell
npm run lint
npx tsc --noEmit
npm test
npm run build
npm start
```

`npm start` runs the compiled server and expects PostgreSQL and Redis to still be running from `ROOT`. Stop it with `Ctrl+C`.

Workdir: `ROOT`

```powershell
docker build -f apps/api/Dockerfile -t restaurant-fun-api:ci .
```

## Verification checklist

Use this as the final clean run after all files exist. Follow the order exactly.

Workdir: `ROOT`

```powershell
docker compose up -d postgres redis
docker compose ps
```

Workdir: `API`

```powershell
npm install
Copy-Item -Path .env.example -Destination .env
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run lint
npx tsc --noEmit
npm test
npm run build
npm run dev
```

Git Bash/macOS/Linux equivalent for the API block:

```bash
npm install
cp .env.example .env
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run lint
npx tsc --noEmit
npm test
npm run build
npm run dev
```

Workdir: `ROOT`

```powershell
docker build -f apps/api/Dockerfile -t restaurant-fun-api:ci .
docker compose down
```

Use `npm ci` instead of `npm install` when `package-lock.json` already exists and you want a clean locked install. Use `npm run prisma:deploy` instead of `npm run prisma:migrate` in production or CI.

None of these commands were run here because the backend code is intentionally not implemented.

## Troubleshooting: `npm ci` gives EPERM on a Next.js file

Cause: `apps/api/package.json` did not exist, so npm used the frontend root `package.json` and tried to reinstall root `node_modules`. The locked file was probably held by a running Next.js dev server, an editor, or antivirus.

Fix:

1. Stop any running frontend dev server and close editors that have the project open.
2. Workdir: `ROOT`. Check whether the frontend install was damaged:

```bash
npm run build
```

3. If that build fails, reinstall root dependencies:

```bash
rm -rf node_modules
npm ci
```

4. Create every Phase 1 backend file, including `apps/api/package.json`.
5. Workdir: `API`. Run `npm install` first. Only use `npm ci` later, after `apps/api/package-lock.json` exists.

