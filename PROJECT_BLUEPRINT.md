# Restaurant Fun System — Complete File Blueprint

Source: `documentation.md` + `documentation_games.md`. Every file below lists its purpose and its full intended code. Create the files at the shown paths and the project is complete.

## 0. Additions made to the documentation

- `User.points`, `Table.qrToken`, `Order.assignedWaiterId`, `GameSession.won/durationMs/wrongAnswers` fields so the documented flows can actually be stored.
- Registration always creates `CUSTOMER`; staff accounts come from `prisma/seed.ts` (no role field accepted from clients).
- `/games/start` accepts `tableId`; `/games/submit` accepts optional `sessionId` (falls back to the newest open session) — required to link a session to a table/user safely.
- `GET /api/orders` (staff/chef/waiter) and `GET /api/health`.
- `GET/PATCH /api/notifications` endpoints for the documented `Notification` entity.
- In-process token-bucket limiter for `game:move` (10 moves/sec) to satisfy the security note.
- Small score contribution (`floor(score/100)`) in the reward formula, on top of the documented base/win/time/penalty rules.
- Web mirrors the few UI-facing types locally instead of wiring a monorepo package into Next.js.

## 1. Folder structure

```text
resturantFunSystem/
├── documentation.md
├── documentation_games.md
├── PROJECT_BLUEPRINT.md                <- this file
├── package.json
├── tsconfig.json
├── .env.example
├── docker-compose.yml
├── .github/
│   └── workflows/
│       └── ci.yml
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── packages/
│   └── shared/
│       ├── package.json
│       └── src/
│           ├── index.ts
│           ├── types.ts
│           ├── constants.ts
│           ├── reward-formula.ts
│           └── reward-formula.test.ts
├── apps/
│   ├── api/
│   │   ├── Dockerfile
│   │   ├── package.json
│   │   ├── src/
│   │   │   ├── main.ts
│   │   │   ├── app.module.ts
│   │   │   ├── config/
│   │   │   │   └── env.validation.ts
│   │   │   ├── prisma/
│   │   │   │   ├── prisma.module.ts
│   │   │   │   └── prisma.service.ts
│   │   │   ├── common/
│   │   │   │   ├── decorators/
│   │   │   │   │   ├── public.decorator.ts
│   │   │   │   │   ├── roles.decorator.ts
│   │   │   │   │   └── current-user.decorator.ts
│   │   │   │   ├── guards/
│   │   │   │   │   ├── jwt-auth.guard.ts
│   │   │   │   │   └── roles.guard.ts
│   │   │   │   ├── filters/
│   │   │   │   │   └── all-exceptions.filter.ts
│   │   │   │   └── rate-limit.ts
│   │   │   ├── cache/
│   │   │   │   ├── cache.module.ts
│   │   │   │   └── cache.service.ts
│   │   │   ├── queue/
│   │   │   │   └── queue.module.ts
│   │   │   ├── realtime/
│   │   │   │   ├── realtime.module.ts
│   │   │   │   ├── realtime.gateway.ts
│   │   │   │   └── realtime.service.ts
│   │   │   ├── auth/
│   │   │   │   ├── auth.module.ts
│   │   │   │   ├── auth.controller.ts
│   │   │   │   ├── auth.service.ts
│   │   │   │   ├── jwt.strategy.ts
│   │   │   │   └── dto/
│   │   │   │       ├── login.dto.ts
│   │   │   │       └── register.dto.ts
│   │   │   ├── tables/
│   │   │   │   ├── tables.module.ts
│   │   │   │   ├── tables.controller.ts
│   │   │   │   ├── tables.service.ts
│   │   │   │   └── qr.service.ts
│   │   │   ├── menu/
│   │   │   │   ├── menu.module.ts
│   │   │   │   ├── menu.controller.ts
│   │   │   │   ├── menu.service.ts
│   │   │   │   └── dto/create-menu-item.dto.ts
│   │   │   ├── orders/
│   │   │   │   ├── orders.module.ts
│   │   │   │   ├── orders.controller.ts
│   │   │   │   ├── orders.service.ts
│   │   │   │   ├── dto/create-order.dto.ts
│   │   │   │   ├── dto/update-order-status.dto.ts
│   │   │   │   └── processors/order-placement.processor.ts
│   │   │   ├── kitchen/
│   │   │   │   ├── kitchen.module.ts
│   │   │   │   ├── kitchen.controller.ts
│   │   │   │   └── processors/kitchen-ticket.processor.ts
│   │   │   ├── waiter/
│   │   │   │   ├── waiter.module.ts
│   │   │   │   ├── waiter.controller.ts
│   │   │   │   └── waiter.service.ts
│   │   │   ├── rewards/
│   │   │   │   ├── rewards.module.ts
│   │   │   │   ├── rewards.controller.ts
│   │   │   │   ├── rewards.service.ts
│   │   │   │   └── processors/reward-calculation.processor.ts
│   │   │   ├── games/
│   │   │   │   ├── games.module.ts
│   │   │   │   ├── games.controller.ts
│   │   │   │   ├── games.service.ts
│   │   │   │   └── dto/
│   │   │   │       ├── start-game.dto.ts
│   │   │   │       ├── submit-game.dto.ts
│   │   │   │       └── game-move.dto.ts
│   │   │   ├── notifications/
│   │   │   │   ├── notifications.module.ts
│   │   │   │   ├── notifications.controller.ts
│   │   │   │   └── notifications.service.ts
│   │   │   └── health/
│   │   │       ├── health.module.ts
│   │   │       └── health.controller.ts
│   │   └── test/
│   │       └── games.service.spec.ts
│   └── web/
│       ├── Dockerfile
│       ├── package.json
│       ├── next.config.mjs
│       ├── postcss.config.mjs
│       ├── tailwind.config.ts
│       ├── tsconfig.json
│       ├── src/
│       │   ├── app/
│       │   │   ├── layout.tsx
│       │   │   ├── globals.css
│       │   │   ├── page.tsx
│       │   │   ├── login/page.tsx
│       │   │   ├── register/page.tsx
│       │   │   ├── t/[tableId]/page.tsx
│       │   │   ├── games/start/page.tsx
│       │   │   ├── games/[sessionId]/page.tsx
│       │   │   ├── rewards/page.tsx
│       │   │   ├── staff/login/page.tsx
│       │   │   ├── staff/orders/page.tsx
│       │   │   ├── chef/page.tsx
│       │   │   └── waiter/page.tsx
│       │   ├── components/
│       │   │   ├── providers.tsx
│       │   │   ├── auth/AuthForm.tsx
│       │   │   ├── menu/MenuList.tsx
│       │   │   ├── menu/MenuItemCard.tsx
│       │   │   ├── orders/OrderSummary.tsx
│       │   │   ├── orders/OrderStatus.tsx
│       │   │   ├── waiter/CallWaiterButton.tsx
│       │   │   ├── games/GameLauncher.tsx
│       │   │   ├── games/GameHost.tsx
│       │   │   ├── games/TicTacToe.tsx
│       │   │   ├── games/MemoryMatch.tsx
│       │   │   ├── games/TriviaQuiz.tsx
│       │   │   ├── games/WordScramble.tsx
│       │   │   ├── rewards/RewardsPanel.tsx
│       │   │   ├── staff/StaffOrders.tsx
│       │   │   ├── staff/ChefBoard.tsx
│       │   │   └── staff/WaiterBoard.tsx
│       │   ├── store/
│       │   │   ├── index.ts
│       │   │   ├── hooks.ts
│       │   │   └── slices/
│       │   │       ├── authSlice.ts
│       │   │       ├── menuSlice.ts
│       │   │       ├── orderSlice.ts
│       │   │       ├── gameSlice.ts
│       │   │       └── rewardSlice.ts
│       │   ├── lib/
│       │   │   ├── api.ts
│       │   │   ├── socket.ts
│       │   │   ├── i18n.ts
│       │   │   └── utils.ts
│       │   ├── types/
│       │   │   └── index.ts
│       │   └── locales/
│       │       └── en.json
│       └── tests/
│           └── GameHost.test.tsx
```

## 2. File-by-file code

### 2.1 Root & tooling

#### `package.json`
**Contains:** npm workspaces (`apps/*`, `packages/*`) and one command per lifecycle step.

```json
{
  "name": "restaurant-fun-system",
  "private": true,
  "workspaces": ["apps/*", "packages/*"],
  "scripts": {
    "dev": "concurrently \"npm run dev -w apps/api\" \"npm run dev -w apps/web\"",
    "build": "npm run build -w packages/shared && npm run build -w apps/api && npm run build -w apps/web",
    "lint": "npm run lint --workspaces --if-present",
    "test": "npm test --workspaces --if-present",
    "prisma:generate": "prisma generate --schema prisma/schema.prisma",
    "prisma:migrate": "prisma migrate dev --schema prisma/schema.prisma",
    "prisma:seed": "ts-node prisma/seed.ts"
  },
  "devDependencies": {
    "concurrently": "^9.0.1",
    "eslint": "^9.8.0",
    "prettier": "^3.3.3",
    "prisma": "^5.17.0",
    "ts-node": "^10.9.2",
    "typescript": "^5.5.4"
  },
  "engines": { "node": ">=20" }
}
```

#### `tsconfig.json`
**Contains:** shared compiler defaults; the API extends it.

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "moduleResolution": "node",
    "lib": ["ES2022"],
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "baseUrl": ".",
    "paths": { "@rf/shared": ["packages/shared/src/index.ts"] },
    "outDir": "dist"
  },
  "exclude": ["node_modules", "dist"]
}
```

#### `.env.example`
**Contains:** every runtime secret/config value; copy to `.env`.

```dotenv
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/restaurant?schema=public
REDIS_URL=redis://localhost:6379
JWT_ACCESS_SECRET=replace-with-a-long-random-string
JWT_REFRESH_SECRET=replace-with-another-long-random-string
JWT_ACCESS_TTL=15m
JWT_REFRESH_TTL=7d
WEB_URL=http://localhost:3000
WEB_PORT=3000
PORT=3001
CORS_ORIGIN=http://localhost:3000
NODE_ENV=development
```

#### `docker-compose.yml`
**Contains:** postgres, redis, api and web services with health checks.

```yaml
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: restaurant
    ports: ["5432:5432"]
    volumes: ["pgdata:/var/lib/postgresql/data"]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      retries: 10

  redis:
    image: redis:7-alpine
    ports: ["6379:6379"]
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      retries: 10

  api:
    build:
      context: .
      dockerfile: apps/api/Dockerfile
    env_file: .env
    environment:
      DATABASE_URL: postgresql://postgres:postgres@postgres:5432/restaurant?schema=public
      REDIS_URL: redis://redis:6379
    ports: ["3001:3001"]
    depends_on:
      postgres: { condition: service_healthy }
      redis: { condition: service_healthy }

  web:
    build:
      context: .
      dockerfile: apps/web/Dockerfile
    environment:
      NEXT_PUBLIC_API_URL: http://localhost:3001
    ports: ["3000:3000"]
    depends_on: [api]

volumes:
  pgdata:
```

#### `.github/workflows/ci.yml`
**Contains:** lint → test → docker build pipeline.

```yaml
name: CI
on: [push, pull_request]

jobs:
  verify:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16-alpine
        env:
          POSTGRES_PASSWORD: postgres
          POSTGRES_DB: restaurant
        ports: ["5432:5432"]
      redis:
        image: redis:7-alpine
        ports: ["6379:6379"]
    env:
      DATABASE_URL: postgresql://postgres:postgres@localhost:5432/restaurant?schema=public
      REDIS_URL: redis://localhost:6379
      JWT_ACCESS_SECRET: ci-access-secret
      JWT_REFRESH_SECRET: ci-refresh-secret
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: npm }
      - run: npm ci
      - run: npm run prisma:generate
      - run: npm run lint
      - run: npm test
      - run: npm run build
      - run: docker build -f apps/api/Dockerfile -t restaurant-api .
      - run: docker build -f apps/web/Dockerfile -t restaurant-web .
```

### 2.2 Prisma

#### `prisma/schema.prisma`
**Contains:** all eight documented entities plus the enums and relations.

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
  STAFF
}

enum OrderStatus {
  PENDING
  CONFIRMED
  PREPARING
  READY
  SERVED
  CANCELLED
}

enum GameType {
  TIC_TAC_TOE
  MEMORY
  TRIVIA
  WORD_SCRAMBLE
}

enum RewardType {
  GAME
  ORDER
  REDEMPTION
}

model User {
  id           String         @id @default(cuid())
  name         String
  email        String         @unique
  passwordHash String
  role         Role           @default(CUSTOMER)
  points       Int            @default(0)
  createdAt    DateTime       @default(now())
  orders       Order[]
  gameSessions GameSession[]
  rewards      Reward[]
  notifications Notification[]
}

model Table {
  id        String        @id @default(cuid())
  number    Int           @unique
  capacity  Int           @default(4)
  qrToken   String        @unique @default(cuid())
  status    String        @default("open")
  createdAt DateTime      @default(now())
  orders    Order[]
  sessions  GameSession[]
}

model MenuItem {
  id               String      @id @default(cuid())
  name             String
  description      String
  price            Decimal     @db.Decimal(10, 2)
  spiceLevel       Int         @default(0)
  allergyInfo      String[]    @default([])
  isDeal           Boolean     @default(false)
  available        Boolean     @default(true)
  createdAt        DateTime    @default(now())
  orderItems       OrderItem[]
}

model Order {
  id              String      @id @default(cuid())
  tableId         String
  userId          String?
  status          OrderStatus @default(PENDING)
  total           Decimal     @db.Decimal(10, 2)
  assignedWaiterId String?
  createdAt       DateTime    @default(now())
  updatedAt       DateTime    @updatedAt
  table           Table       @relation(fields: [tableId], references: [id])
  user            User?       @relation(fields: [userId], references: [id])
  items           OrderItem[]

  @@index([tableId, status])
}

model OrderItem {
  id                 String   @id @default(cuid())
  orderId            String
  menuId             String
  quantity           Int
  unitPrice          Decimal  @db.Decimal(10, 2)
  specialInstructions String?
  order              Order    @relation(fields: [orderId], references: [id], onDelete: Cascade)
  menu               MenuItem @relation(fields: [menuId], references: [id])
}

model Reward {
  id          String     @id @default(cuid())
  userId      String
  points      Int
  type        RewardType
  description String?
  redeemed    Boolean    @default(false)
  createdAt   DateTime   @default(now())
  user        User       @relation(fields: [userId], references: [id])
}

model GameSession {
  id           String    @id @default(cuid())
  tableId      String
  userId       String
  gameType     GameType
  score        Int       @default(0)
  durationMs   Int       @default(0)
  won          Boolean   @default(false)
  wrongAnswers Int       @default(0)
  startedAt    DateTime  @default(now())
  endedAt      DateTime?
  table        Table     @relation(fields: [tableId], references: [id])
  user         User      @relation(fields: [userId], references: [id])
}

model Notification {
  id          String   @id @default(cuid())
  recipientId String
  type        String
  payload     Json
  read        Boolean  @default(false)
  createdAt   DateTime @default(now())
  recipient   User     @relation(fields: [recipientId], references: [id])
}
```

#### `prisma/seed.ts`
**Contains:** staff accounts, 12 tables and a sample menu.

```ts
import { PrismaClient, Role } from '@prisma/client';
import { hash } from 'argon2';

const prisma = new PrismaClient();

async function main() {
  const password = await hash('password123');

  for (const [email, name, role] of [
    ['staff@resto.test', 'Manager', Role.STAFF],
    ['chef@resto.test', 'Chef Lou', Role.CHEF],
    ['waiter@resto.test', 'Waiter Sam', Role.WAITER],
  ] as const) {
    await prisma.user.upsert({
      where: { email },
      update: {},
      create: { email, name, role, passwordHash: password },
    });
  }

  for (let number = 1; number <= 12; number++) {
    await prisma.table.upsert({
      where: { number },
      update: {},
      create: { number, capacity: 4 },
    });
  }

  await prisma.menuItem.createMany({
    skipDuplicates: true,
    data: [
      { name: 'Classic Burger', description: 'Beef patty, cheese, house sauce', price: 12.5, spiceLevel: 1, allergyInfo: ['gluten', 'dairy'], isDeal: false },
      { name: 'Hot Wings', description: 'Six wings in chili glaze', price: 9.0, spiceLevel: 4, allergyInfo: [], isDeal: true },
      { name: 'Garden Salad', description: 'Leafy greens, tomato, vinaigrette', price: 7.5, spiceLevel: 0, allergyInfo: [], isDeal: false },
      { name: 'Choco Cake', description: 'Dark chocolate sponge', price: 6.0, spiceLevel: 0, allergyInfo: ['gluten', 'dairy', 'eggs'], isDeal: false },
    ],
  });
}

main().finally(() => prisma.$disconnect());
```

### 2.3 Shared package

#### `packages/shared/package.json`
**Contains:** build/test scripts for the shared domain code.

```json
{
  "name": "@rf/shared",
  "version": "1.0.0",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "scripts": {
    "build": "tsc -p tsconfig.json",
    "test": "jest --passWithNoTests"
  },
  "devDependencies": {
    "@types/jest": "^29.5.12",
    "jest": "^29.7.0",
    "ts-jest": "^29.2.4",
    "typescript": "^5.5.4"
  },
  "jest": {
    "preset": "ts-jest",
    "testEnvironment": "node"
  }
}
```

#### `packages/shared/tsconfig.json`
**Contains:** shared package compiler options.

```json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": { "outDir": "dist", "rootDir": "src", "declaration": true },
  "include": ["src/**/*.ts"],
  "exclude": ["src/**/*.test.ts", "dist"]
}
```

#### `packages/shared/src/types.ts`
**Contains:** types shared by API modules.

```ts
export type Role = 'CUSTOMER' | 'WAITER' | 'CHEF' | 'STAFF';
export type GameType = 'tic-tac-toe' | 'memory' | 'trivia' | 'word-scramble';
export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'READY' | 'SERVED' | 'CANCELLED';

export interface AuthUser {
  id: string;
  role: Role;
  tableId?: string;
}

export interface JwtPayload {
  sub: string;
  role: Role;
  tableId?: string;
}

export interface GameState {
  score: number;
  startedAt: number;
  moves: number;
  won?: boolean;
  wrongAnswers?: number;
}

export interface RewardJobPayload {
  userId: string;
  sessionId: string;
  gameType: GameType;
  score: number;
  durationMs?: number;
  won?: boolean;
  wrongAnswers?: number;
}

export interface GameMoveAction {
  points?: number;
  won?: boolean;
  wrong?: boolean;
  [key: string]: unknown;
}
```

#### `packages/shared/src/constants.ts`
**Contains:** queue names, Redis key builders, Socket rooms and event names.

```ts
export const QUEUE_NAMES = {
  ORDER_PLACEMENT: 'order-placement',
  KITCHEN_TICKET: 'kitchen-ticket',
  REWARD_CALCULATION: 'reward-calculation',
} as const;

export const REDIS_KEYS = {
  menuAll: 'menu:all',
  menuForTable: (id: string) => `menu:table:${id}`,
  session: (token: string) => `session:${token}`,
  game: (sessionId: string) => `game:${sessionId}`,
  notifications: (userId: string) => `notifications:${userId}`,
  orderStatus: (orderId: string) => `order:status:${orderId}`,
  rewards: (userId: string) => `rewards:${userId}`,
} as const;

export const SOCKET_ROOMS = {
  table: (id: string) => `table:${id}`,
  kitchen: 'kitchen',
  waiter: (id: string) => `waiter:${id}`,
  customer: (id: string) => `customer:${id}`,
} as const;

export const EVENTS = {
  ORDER_NEW: 'order:new',
  ORDER_STATUS_UPDATED: 'order:status:updated',
  CALL_WAITER: 'call:waiter',
  GAME_SCORE_UPDATE: 'game:score:update',
  REWARD_UPDATED: 'reward:updated',
  KITCHEN_TICKET_NEW: 'kitchen:ticket:new',
} as const;

export const GAME_TYPES = ['tic-tac-toe', 'memory', 'trivia', 'word-scramble'] as const;

export const DB_GAME_TYPE: Record<(typeof GAME_TYPES)[number], string> = {
  'tic-tac-toe': 'TIC_TAC_TOE',
  memory: 'MEMORY',
  trivia: 'TRIVIA',
  'word-scramble': 'WORD_SCRAMBLE',
};

export const CACHE_TTL = {
  menuAll: 3600,
  menuTable: 300,
  game: 7200,
  notifications: 86400,
  refreshSession: 604800,
} as const;
```

#### `packages/shared/src/reward-formula.ts`
**Contains:** the pure point calculation used by the BullMQ worker.

```ts
import type { GameType } from './types';

export interface RewardInput {
  gameType: GameType;
  score: number;
  won?: boolean;
  durationMs?: number;
  wrongAnswers?: number;
}

export function computeRewardPoints(input: RewardInput): number {
  const base = 10;
  const winBonus = input.won ? 5 : 0;
  const minutes = Math.max(0, Math.floor((input.durationMs ?? 0) / 60000));
  const timeBonus = Math.min(3, minutes);
  const penaltyTypes: GameType[] = ['trivia', 'word-scramble'];
  const wrongPenalty = penaltyTypes.includes(input.gameType) ? Math.max(0, input.wrongAnswers ?? 0) : 0;
  const scoreBonus = Math.max(0, Math.floor(input.score / 100));

  return Math.max(0, base + winBonus + timeBonus + scoreBonus - wrongPenalty);
}
```

#### `packages/shared/src/reward-formula.test.ts`
**Contains:** one runnable check of the documented formula.

```ts
import { computeRewardPoints } from './reward-formula';

describe('computeRewardPoints', () => {
  it('applies base, win, capped time bonus and score bonus', () => {
    expect(computeRewardPoints({ gameType: 'memory', score: 120, won: true, durationMs: 300000 })).toBe(20);
  });

  it('subtracts wrong answers only for penalty games', () => {
    expect(computeRewardPoints({ gameType: 'trivia', score: 50, wrongAnswers: 3 })).toBe(7);
    expect(computeRewardPoints({ gameType: 'memory', score: 50, wrongAnswers: 3 })).toBe(10);
  });

  it('never returns negative points', () => {
    expect(computeRewardPoints({ gameType: 'word-scramble', score: 0, wrongAnswers: 99 })).toBe(0);
  });
});
```

#### `packages/shared/src/index.ts`
**Contains:** public barrel for the shared package.

```ts
export * from './types';
export * from './constants';
export * from './reward-formula';
```

### 2.4 API (NestJS)

#### `apps/api/package.json`
**Contains:** API dependencies and scripts.

```json
{
  "name": "api",
  "private": true,
  "scripts": {
    "dev": "nest start --watch",
    "build": "nest build",
    "start": "node dist/main.js",
    "lint": "eslint \"src/**/*.ts\"",
    "test": "jest --passWithNoTests"
  },
  "dependencies": {
    "@nestjs/bullmq": "^10.2.0",
    "@nestjs/common": "^10.3.10",
    "@nestjs/config": "^3.2.3",
    "@nestjs/core": "^10.3.10",
    "@nestjs/jwt": "^10.2.0",
    "@nestjs/passport": "^10.0.3",
    "@nestjs/platform-express": "^10.3.10",
    "@nestjs/websockets": "^10.3.10",
    "@prisma/client": "^5.17.0",
    "@rf/shared": "1.0.0",
    "argon2": "^0.40.1",
    "bullmq": "^5.21.2",
    "class-transformer": "^0.5.1",
    "class-validator": "^0.14.1",
    "cookie-parser": "^1.4.6",
    "ioredis": "^5.4.1",
    "jsonwebtoken": "^9.0.2",
    "passport": "^0.7.0",
    "passport-jwt": "^4.0.1",
    "qrcode": "^1.5.4",
    "reflect-metadata": "^0.2.2",
    "rxjs": "^7.8.1",
    "socket.io": "^4.17.3"
  },
  "devDependencies": {
    "@nestjs/cli": "^10.3.2",
    "@nestjs/testing": "^10.3.10",
    "@types/cookie-parser": "^1.4.7",
    "@types/express": "^4.17.21",
    "@types/jest": "^29.5.12",
    "@types/jsonwebtoken": "^9.0.6",
    "@types/node": "^20.14.10",
    "@types/passport-jwt": "^4.0.1",
    "@types/qrcode": "^1.5.5",
    "jest": "^29.7.0",
    "ts-jest": "^29.2.4",
    "typescript": "^5.5.4"
  },
  "jest": {
    "preset": "ts-jest",
    "testEnvironment": "node",
    "moduleNameMapper": { "^@rf/shared$": "<rootDir>/../../packages/shared/src/index.ts" }
  }
}
```

#### `apps/api/Dockerfile`
**Contains:** multi-stage build; Prisma Client is generated in the dependency stage.

```dockerfile
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
COPY apps/api/package.json apps/api/
COPY packages/shared/package.json packages/shared/
COPY prisma ./prisma
RUN npm ci && npx prisma generate --schema prisma/schema.prisma

FROM node:20-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build -w packages/shared && npm run build -w apps/api

FROM node:20-alpine AS run
WORKDIR /app
ENV NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/apps/api/dist ./apps/api/dist
COPY --from=build /app/packages/shared/dist ./packages/shared/dist
COPY prisma ./prisma
EXPOSE 3001
CMD ["node", "apps/api/dist/main.js"]
```

#### `apps/api/src/main.ts`
**Contains:** bootstrap, cookies, CORS, validation and the global exception filter.

```ts
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(cookieParser());
  app.enableCors({
    origin: process.env.CORS_ORIGIN?.split(',') ?? true,
    credentials: true,
  });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.useGlobalFilters(new AllExceptionsFilter());
  app.enableShutdownHooks();
  await app.listen(process.env.PORT ?? 3001);
}

void bootstrap();
```

#### `apps/api/src/app.module.ts`
**Contains:** root module; JWT guard then role guard apply to every route unless decorated `@Public()`.

```ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { validateEnv } from './config/env.validation';
import { PrismaModule } from './prisma/prisma.module';
import { CacheModule } from './cache/cache.module';
import { QueueModule } from './queue/queue.module';
import { RealtimeModule } from './realtime/realtime.module';
import { AuthModule } from './auth/auth.module';
import { TablesModule } from './tables/tables.module';
import { MenuModule } from './menu/menu.module';
import { OrdersModule } from './orders/orders.module';
import { KitchenModule } from './kitchen/kitchen.module';
import { WaiterModule } from './waiter/waiter.module';
import { RewardsModule } from './rewards/rewards.module';
import { GamesModule } from './games/games.module';
import { NotificationsModule } from './notifications/notifications.module';
import { HealthModule } from './health/health.module';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    PrismaModule,
    CacheModule,
    QueueModule,
    RealtimeModule,
    AuthModule,
    TablesModule,
    MenuModule,
    OrdersModule,
    KitchenModule,
    WaiterModule,
    RewardsModule,
    GamesModule,
    NotificationsModule,
    HealthModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule {}
```

#### `apps/api/src/config/env.validation.ts`
**Contains:** fail-fast environment validation at startup.

```ts
import { plainToInstance } from 'class-transformer';
import { IsString, validateSync } from 'class-validator';

class EnvironmentVariables {
  @IsString() DATABASE_URL!: string;
  @IsString() REDIS_URL!: string;
  @IsString() JWT_ACCESS_SECRET!: string;
  @IsString() JWT_REFRESH_SECRET!: string;
}

export function validateEnv(config: Record<string, unknown>) {
  const validated = plainToInstance(EnvironmentVariables, config, { enableImplicitConversion: true });
  const errors = validateSync(validated, { skipMissingProperties: false });
  if (errors.length > 0) {
    throw new Error(`Invalid environment: ${errors.map((e) => e.toString()).join(', ')}`);
  }
  return validated;
}
```

#### `apps/api/src/prisma/prisma.service.ts`
**Contains:** the single PrismaClient instance with lifecycle hooks.

```ts
import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
```

#### `apps/api/src/prisma/prisma.module.ts`
**Contains:** global Prisma provider.

```ts
import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global()
@Module({ providers: [PrismaService], exports: [PrismaService] })
export class PrismaModule {}
```

#### `apps/api/src/common/decorators/public.decorator.ts`
**Contains:** marker for unauthenticated routes.

```ts
import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
```

#### `apps/api/src/common/decorators/roles.decorator.ts`
**Contains:** role metadata setter.

```ts
import { SetMetadata } from '@nestjs/common';
import type { Role } from '@rf/shared';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
```

#### `apps/api/src/common/decorators/current-user.decorator.ts`
**Contains:** request user extraction helper.

```ts
import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { AuthUser } from '@rf/shared';

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthUser => ctx.switchToHttp().getRequest().user,
);
```

#### `apps/api/src/common/guards/jwt-auth.guard.ts`
**Contains:** global JWT guard with `@Public()` bypass.

```ts
import { ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private readonly reflector: Reflector) {
    super();
  }

  canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;
    return super.canActivate(context);
  }
}
```

#### `apps/api/src/common/guards/roles.guard.ts`
**Contains:** global role guard reads `@Roles(...)` metadata.

```ts
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { AuthUser } from '@rf/shared';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!roles?.length) return true;
    const user = context.switchToHttp().getRequest<{ user?: AuthUser }>().user;
    return Boolean(user && roles.includes(user.role));
  }
}
```

#### `apps/api/src/common/filters/all-exceptions.filter.ts`
**Contains:** uniform JSON error shape.

```ts
import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import type { Request, Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const message = exception instanceof HttpException ? exception.getResponse() : 'Internal server error';

    if (status >= 500) this.logger.error(`${request.method} ${request.url}`, exception as Error);
    response.status(status).json({
      statusCode: status,
      path: request.url,
      timestamp: new Date().toISOString(),
      error: message,
    });
  }
}
```

#### `apps/api/src/common/rate-limit.ts`
**Contains:** 10-moves-per-second token bucket for game moves.

```ts
type Bucket = { tokens: number; updatedAt: number };
const buckets = new Map<string, Bucket>();

export function allowMove(userId: string, max = 10, windowMs = 1000): boolean {
  const now = Date.now();
  const bucket = buckets.get(userId) ?? { tokens: max, updatedAt: now };
  bucket.tokens = Math.min(max, bucket.tokens + ((now - bucket.updatedAt) / windowMs) * max);
  bucket.updatedAt = now;
  const allowed = bucket.tokens >= 1;
  if (allowed) bucket.tokens -= 1;
  buckets.set(userId, bucket);
  return allowed;
}
```

#### `apps/api/src/cache/cache.service.ts`
**Contains:** typed JSON wrapper over Redis for all documented cache keys.

```ts
import { Inject, Injectable } from '@nestjs/common';
import type Redis from 'ioredis';

export const REDIS = 'REDIS_CLIENT';

@Injectable()
export class CacheService {
  constructor(@Inject(REDIS) private readonly redis: Redis) {}

  async getJson<T>(key: string): Promise<T | null> {
    const value = await this.redis.get(key);
    return value ? (JSON.parse(value) as T) : null;
  }

  async setJson(key: string, value: unknown, ttlSeconds?: number): Promise<void> {
    const serialized = JSON.stringify(value);
    if (ttlSeconds) await this.redis.set(key, serialized, 'EX', ttlSeconds);
    else await this.redis.set(key, serialized);
  }

  async del(key: string): Promise<void> {
    await this.redis.del(key);
  }

  async keys(pattern: string): Promise<string[]> {
    return this.redis.keys(pattern);
  }
}
```

#### `apps/api/src/cache/cache.module.ts`
**Contains:** global Redis connection and cache service.

```ts
import { Global, Module } from '@nestjs/common';
import Redis from 'ioredis';
import { CacheService, REDIS } from './cache.service';

const redisProvider = {
  provide: REDIS,
  useFactory: () => new Redis(process.env.REDIS_URL ?? 'redis://localhost:6379'),
};

@Global()
@Module({ providers: [redisProvider, CacheService], exports: [redisProvider, CacheService] })
export class CacheModule {}
```

#### `apps/api/src/queue/queue.module.ts`
**Contains:** the three documented BullMQ queues.

```ts
import { Global, Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import type Redis from 'ioredis';
import { REDIS } from '../cache/cache.service';
import { QUEUE_NAMES } from '@rf/shared';

@Global()
@Module({
  imports: [
    BullModule.forRootAsync({
      inject: [REDIS],
      useFactory: (redis: Redis) => ({ connection: redis }),
    }),
    BullModule.registerQueue(
      { name: QUEUE_NAMES.ORDER_PLACEMENT },
      { name: QUEUE_NAMES.KITCHEN_TICKET },
      { name: QUEUE_NAMES.REWARD_CALCULATION },
    ),
  ],
  exports: [BullModule],
})
export class QueueModule {}
```

#### `apps/api/src/realtime/realtime.service.ts`
**Contains:** room-safe emit helpers used by services and workers.

```ts
import { Injectable } from '@nestjs/common';
import type { Server } from 'socket.io';
import { SOCKET_ROOMS } from '@rf/shared';

@Injectable()
export class RealtimeService {
  private server?: Server;

  setServer(server: Server) {
    this.server = server;
  }

  emitToRoom(room: string, event: string, payload: unknown) {
    this.server?.to(room).emit(event, payload);
  }

  emitToUser(userId: string, event: string, payload: unknown) {
    this.emitToRoom(SOCKET_ROOMS.customer(userId), event, payload);
  }
}
```

#### `apps/api/src/realtime/realtime.gateway.ts`
**Contains:** Socket.IO handshake auth, room joins and the `game:move` handler.

```ts
import { forwardRef, Inject, Injectable } from '@nestjs/common';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';
import { verify } from 'jsonwebtoken';
import { SOCKET_ROOMS } from '@rf/shared';
import { RealtimeService } from './realtime.service';
import { GamesService } from '../games/games.service';
import type { GameMoveDto } from '../games/dto/game-move.dto';

@Injectable()
@WebSocketGateway({ cors: { origin: process.env.CORS_ORIGIN?.split(',') ?? '*', credentials: true } })
export class RealtimeGateway implements OnGatewayConnection {
  @WebSocketServer() server!: Server;

  constructor(
    private readonly realtime: RealtimeService,
    @Inject(forwardRef(() => GamesService)) private readonly games: GamesService,
  ) {}

  afterInit(server: Server) {
    this.realtime.setServer(server);
  }

  handleConnection(client: Socket) {
    const token =
      (client.handshake.auth?.token as string | undefined) ??
      client.handshake.headers.cookie?.match(/access_token=([^;]+)/)?.[1];
    if (!token) {
      client.disconnect();
      return;
    }
    try {
      const payload = verify(token, process.env.JWT_ACCESS_SECRET!) as {
        sub: string;
        role: string;
        tableId?: string;
      };
      client.join(SOCKET_ROOMS.customer(payload.sub));
      if (payload.role === 'CHEF' || payload.role === 'STAFF') client.join(SOCKET_ROOMS.kitchen);
      if (payload.role === 'WAITER') client.join(SOCKET_ROOMS.waiter(payload.sub));
      if (payload.tableId) client.join(SOCKET_ROOMS.table(payload.tableId));
    } catch {
      client.disconnect();
    }
  }

  @SubscribeMessage('game:move')
  async onMove(@ConnectedSocket() client: Socket, @MessageBody() body: GameMoveDto) {
    const token = client.handshake.auth?.token as string | undefined;
    if (!token) return { ok: false };
    const payload = verify(token, process.env.JWT_ACCESS_SECRET!) as { sub: string };
    const result = await this.games.move(payload.sub, body);
    return { ok: true, ...result };
  }
}
```

#### `apps/api/src/realtime/realtime.module.ts`
**Contains:** realtime providers; uses `forwardRef` because games emit scores too.

```ts
import { forwardRef, Module } from '@nestjs/common';
import { RealtimeGateway } from './realtime.gateway';
import { RealtimeService } from './realtime.service';
import { GamesModule } from '../games/games.module';

@Module({
  imports: [forwardRef(() => GamesModule)],
  providers: [RealtimeGateway, RealtimeService],
  exports: [RealtimeService],
})
export class RealtimeModule {}
```

#### `apps/api/src/auth/dto/register.dto.ts`
**Contains:** registration input; no role field is accepted.

```ts
import { IsEmail, IsString, MinLength } from 'class-validator';

export class RegisterDto {
  @IsString() @MinLength(2) name!: string;
  @IsEmail() email!: string;
  @MinLength(8) password!: string;
}
```

#### `apps/api/src/auth/dto/login.dto.ts`
**Contains:** login input.

```ts
import { IsEmail, IsString } from 'class-validator';

export class LoginDto {
  @IsEmail() email!: string;
  @IsString() password!: string;
}
```

#### `apps/api/src/auth/jwt.strategy.ts`
**Contains:** JWT extraction from header or HttpOnly cookie and user lookup.

```ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import type { Request } from 'express';
import type { JwtPayload } from '@rf/shared';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        ExtractJwt.fromAuthHeaderAsBearerToken(),
        (req: Request) => req?.cookies?.access_token,
      ]),
      secretOrKey: process.env.JWT_ACCESS_SECRET!,
    });
  }

  async validate(payload: JwtPayload) {
    const user = await this.prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user) throw new UnauthorizedException('User not found');
    return { id: user.id, role: user.role, tableId: payload.tableId };
  }
}
```

#### `apps/api/src/auth/auth.service.ts`
**Contains:** register/login/refresh/logout, argon2 hashing and Redis refresh sessions.

```ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { hash, verify } from 'argon2';
import type { Role, JwtPayload } from '@rf/shared';
import { REDIS_KEYS, CACHE_TTL } from '@rf/shared';
import { PrismaService } from '../prisma/prisma.service';
import { CacheService } from '../cache/cache.service';
import type { RegisterDto } from './dto/register.dto';
import type { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly cache: CacheService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) throw new UnauthorizedException('Email already registered');
    const user = await this.prisma.user.create({
      data: { name: dto.name, email: dto.email, passwordHash: await hash(dto.password) },
    });
    return this.issueTokens(user.id, user.role);
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user || !(await verify(user.passwordHash, dto.password))) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return this.issueTokens(user.id, user.role);
  }

  async refresh(token?: string) {
    if (!token) throw new UnauthorizedException('Missing refresh token');
    const payload = await this.jwt.verifyAsync<JwtPayload>(token, {
      secret: process.env.JWT_REFRESH_SECRET,
    });
    const session = await this.cache.getJson<{ userId: string }>(REDIS_KEYS.session(token));
    if (!session || session.userId !== payload.sub) throw new UnauthorizedException('Session expired');
    const user = await this.prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user) throw new UnauthorizedException('User not found');
    await this.cache.del(REDIS_KEYS.session(token));
    return this.issueTokens(user.id, user.role);
  }

  async logout(token?: string) {
    if (token) await this.cache.del(REDIS_KEYS.session(token));
  }

  private async issueTokens(userId: string, role: Role) {
    const payload: JwtPayload = { sub: userId, role };
    const accessToken = await this.jwt.signAsync(payload, {
      secret: process.env.JWT_ACCESS_SECRET,
      expiresIn: process.env.JWT_ACCESS_TTL ?? '15m',
    });
    const refreshToken = await this.jwt.signAsync(payload, {
      secret: process.env.JWT_REFRESH_SECRET,
      expiresIn: process.env.JWT_REFRESH_TTL ?? '7d',
    });
    await this.cache.setJson(REDIS_KEYS.session(refreshToken), { userId }, CACHE_TTL.refreshSession);
    return { accessToken, refreshToken };
  }
}
```

#### `apps/api/src/auth/auth.controller.ts`
**Contains:** auth routes with HttpOnly cookie handling.

```ts
import { Body, Controller, Get, Post, Req, Res } from '@nestjs/common';
import type { Response } from 'express';
import { Public } from '../common/decorators/public.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthUser } from '@rf/shared';
import { AuthService } from './auth.service';
import type { RegisterDto } from './dto/register.dto';
import type { LoginDto } from './dto/login.dto';

@Controller('api/auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Post('register')
  async register(@Body() dto: RegisterDto, @Res({ passthrough: true }) res: Response) {
    const tokens = await this.auth.register(dto);
    this.setCookies(res, tokens);
    return { ok: true };
  }

  @Public()
  @Post('login')
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    const tokens = await this.auth.login(dto);
    this.setCookies(res, tokens);
    return { ok: true };
  }

  @Public()
  @Post('refresh')
  async refresh(@Req() req: RequestWithCookies, @Res({ passthrough: true }) res: Response) {
    const tokens = await this.auth.refresh(req.cookies?.refresh_token);
    this.setCookies(res, tokens);
    return { ok: true };
  }

  @Post('logout')
  async logout(@Req() req: RequestWithCookies, @Res({ passthrough: true }) res: Response) {
    await this.auth.logout(req.cookies?.refresh_token);
    res.clearCookie('access_token');
    res.clearCookie('refresh_token');
    return { ok: true };
  }

  @Get('me')
  me(@CurrentUser() user: AuthUser) {
    return user;
  }

  private setCookies(res: Response, tokens: { accessToken: string; refreshToken: string }) {
    const base = {
      httpOnly: true,
      sameSite: 'lax' as const,
      secure: process.env.NODE_ENV === 'production',
      path: '/',
    };
    res.cookie('access_token', tokens.accessToken, { ...base, maxAge: 15 * 60 * 1000 });
    res.cookie('refresh_token', tokens.refreshToken, { ...base, maxAge: 7 * 24 * 60 * 60 * 1000 });
  }
}

type RequestWithCookies = { cookies?: { refresh_token?: string } };
```

#### `apps/api/src/auth/auth.module.ts`
**Contains:** auth wiring; JWT and Passport registration.

```ts
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './jwt.strategy';

@Module({
  imports: [PassportModule, JwtModule.register({})],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [AuthService],
})
export class AuthModule {}
```

#### `apps/api/src/tables/qr.service.ts`
**Contains:** QR code URL/data-URL generation for a table.

```ts
import { Injectable, NotFoundException } from '@nestjs/common';
import QRCode from 'qrcode';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class QrService {
  constructor(private readonly prisma: PrismaService) {}

  async generate(tableId: string) {
    const table = await this.prisma.table.findUnique({ where: { id: tableId } });
    if (!table) throw new NotFoundException('Table not found');
    const url = `${process.env.WEB_URL ?? 'http://localhost:3000'}/t/${table.qrToken}`;
    return { tableId: table.id, url, dataUrl: await QRCode.toDataURL(url) };
  }
}
```

#### `apps/api/src/tables/tables.service.ts`
**Contains:** table lookup by id or QR token, listing and status changes.

```ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TablesService {
  constructor(private readonly prisma: PrismaService) {}

  findByTokenOrId(value: string) {
    return this.prisma.table.findFirst({ where: { OR: [{ id: value }, { qrToken: value }] } });
  }

  list() {
    return this.prisma.table.findMany({ orderBy: { number: 'asc' } });
  }

  async setStatus(id: string, status: string) {
    try {
      return await this.prisma.table.update({ where: { id }, data: { status } });
    } catch {
      throw new NotFoundException('Table not found');
    }
  }
}
```

#### `apps/api/src/tables/tables.controller.ts`
**Contains:** public QR endpoint and staff table routes.

```ts
import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { Public } from '../common/decorators/public.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { TablesService } from './tables.service';
import { QrService } from './qr.service';

@Controller()
export class TablesController {
  constructor(
    private readonly tables: TablesService,
    private readonly qr: QrService,
  ) {}

  @Public()
  @Get('qr/:tableId')
  async qr(@Param('tableId') tableId: string) {
    const table = await this.tables.findByTokenOrId(tableId);
    if (!table) return { url: null, dataUrl: null };
    return this.qr.generate(table.id);
  }

  @Roles('STAFF', 'WAITER', 'CHEF')
  @Get('api/tables')
  list() {
    return this.tables.list();
  }

  @Roles('STAFF')
  @Patch('api/tables/:id/status')
  status(@Param('id') id: string, @Body() body: { status: string }) {
    return this.tables.setStatus(id, body.status);
  }
}
```

#### `apps/api/src/tables/tables.module.ts`
**Contains:** table providers.

```ts
import { Module } from '@nestjs/common';
import { TablesController } from './tables.controller';
import { TablesService } from './tables.service';
import { QrService } from './qr.service';

@Module({ controllers: [TablesController], providers: [TablesService, QrService], exports: [TablesService] })
export class TablesModule {}
```

#### `apps/api/src/menu/dto/create-menu-item.dto.ts`
**Contains:** menu creation/update input.

```ts
import { IsArray, IsBoolean, IsInt, IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';

export class CreateMenuItemDto {
  @IsString() name!: string;
  @IsString() description!: string;
  @IsNumber() @Min(0) price!: number;
  @IsInt() @Min(0) @Max(5) spiceLevel?: number;
  @IsArray() @IsOptional() allergyInfo?: string[];
  @IsBoolean() @IsOptional() isDeal?: boolean;
  @IsBoolean() @IsOptional() available?: boolean;
}
```

#### `apps/api/src/menu/menu.service.ts`
**Contains:** menu reads with the two documented Redis caches and invalidation on writes.

```ts
import { Injectable } from '@nestjs/common';
import { CACHE_TTL, REDIS_KEYS } from '@rf/shared';
import { PrismaService } from '../prisma/prisma.service';
import { CacheService } from '../cache/cache.service';
import type { CreateMenuItemDto } from './dto/create-menu-item.dto';

@Injectable()
export class MenuService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
  ) {}

  async all() {
    const cached = await this.cache.getJson<unknown[]>(REDIS_KEYS.menuAll);
    if (cached) return cached;
    const items = await this.load();
    await this.cache.setJson(REDIS_KEYS.menuAll, items, CACHE_TTL.menuAll);
    return items;
  }

  async forTable(tableId: string) {
    const key = REDIS_KEYS.menuForTable(tableId);
    const cached = await this.cache.getJson<unknown>(key);
    if (cached) return cached;
    const view = { tableId, items: await this.load() };
    await this.cache.setJson(key, view, CACHE_TTL.menuTable);
    return view;
  }

  async create(dto: CreateMenuItemDto) {
    const item = await this.prisma.menuItem.create({
      data: {
        ...dto,
        price: dto.price,
        spiceLevel: dto.spiceLevel ?? 0,
        allergyInfo: dto.allergyInfo ?? [],
      },
    });
    await this.invalidate();
    return { ...item, price: Number(item.price) };
  }

  async update(id: string, dto: Partial<CreateMenuItemDto>) {
    const item = await this.prisma.menuItem.update({
      where: { id },
      data: { ...dto, price: dto.price },
    });
    await this.invalidate();
    return { ...item, price: Number(item.price) };
  }

  private async load() {
    const items = await this.prisma.menuItem.findMany({
      where: { available: true },
      orderBy: { name: 'asc' },
    });
    return items.map((item) => ({ ...item, price: Number(item.price) }));
  }

  private async invalidate() {
    await this.cache.del(REDIS_KEYS.menuAll);
    const keys = await this.cache.keys('menu:table:*');
    await Promise.all(keys.map((key) => this.cache.del(key)));
  }
}
```

#### `apps/api/src/menu/menu.controller.ts`
**Contains:** public per-table menu and staff menu management.

```ts
import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { Public } from '../common/decorators/public.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { MenuService } from './menu.service';
import type { CreateMenuItemDto } from './dto/create-menu-item.dto';

@Controller()
export class MenuController {
  constructor(private readonly menu: MenuService) {}

  @Public()
  @Get('menu/:tableId')
  forTable(@Param('tableId') tableId: string) {
    return this.menu.forTable(tableId);
  }

  @Roles('STAFF')
  @Get('api/menu')
  all() {
    return this.menu.all();
  }

  @Roles('STAFF')
  @Post('api/menu')
  create(@Body() dto: CreateMenuItemDto) {
    return this.menu.create(dto);
  }

  @Roles('STAFF')
  @Patch('api/menu/:id')
  update(@Param('id') id: string, @Body() dto: Partial<CreateMenuItemDto>) {
    return this.menu.update(id, dto);
  }
}
```

#### `apps/api/src/menu/menu.module.ts`
**Contains:** menu providers.

```ts
import { Module } from '@nestjs/common';
import { MenuController } from './menu.controller';
import { MenuService } from './menu.service';

@Module({ controllers: [MenuController], providers: [MenuService], exports: [MenuService] })
export class MenuModule {}
```

#### `apps/api/src/orders/dto/create-order.dto.ts`
**Contains:** order creation input with nested items.

```ts
import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

class OrderItemDto {
  @IsString() menuId!: string;
  @IsInt() @Min(1) quantity!: number;
  @IsOptional() @IsString() @MaxLength(300) specialInstructions?: string;
}

export class CreateOrderDto {
  @IsString() tableId!: string;
  @IsArray() @ArrayNotEmpty() @ValidateNested({ each: true }) @Type(() => OrderItemDto)
  items!: OrderItemDto[];
  @IsOptional() @IsString() @MaxLength(500) note?: string;
}
```

#### `apps/api/src/orders/dto/update-order-status.dto.ts`
**Contains:** status patch input.

```ts
import { IsIn, IsString } from 'class-validator';
import type { OrderStatus } from '@rf/shared';

const STATUSES: OrderStatus[] = ['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'SERVED', 'CANCELLED'];

export class UpdateOrderStatusDto {
  @IsString() @IsIn(STATUSES) status!: OrderStatus;
}
```

#### `apps/api/src/orders/orders.service.ts`
**Contains:** validation/pricing, persistence, enqueueing and status updates with cache + socket events.

```ts
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import type { Queue } from 'bullmq';
import { EVENTS, QUEUE_NAMES, REDIS_KEYS, SOCKET_ROOMS, type OrderStatus } from '@rf/shared';
import { PrismaService } from '../prisma/prisma.service';
import { CacheService } from '../cache/cache.service';
import { RealtimeService } from '../realtime/realtime.service';
import type { CreateOrderDto } from './dto/create-order.dto';
import type { UpdateOrderStatusDto } from './dto/update-order-status.dto';

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
    private readonly realtime: RealtimeService,
    @InjectQueue(QUEUE_NAMES.ORDER_PLACEMENT) private readonly orderQueue: Queue,
  ) {}

  async create(userId: string, dto: CreateOrderDto) {
    const ids = dto.items.map((item) => item.menuId);
    const menu = await this.prisma.menuItem.findMany({
      where: { id: { in: ids }, available: true },
    });
    const byId = new Map(menu.map((item) => [item.id, item]));
    let total = 0;
    const items = dto.items.map((item) => {
      const menuItem = byId.get(item.menuId);
      if (!menuItem) throw new BadRequestException(`Menu item ${item.menuId} is unavailable`);
      const unitPrice = Number(menuItem.price);
      total += unitPrice * item.quantity;
      return {
        menuId: item.menuId,
        quantity: item.quantity,
        unitPrice,
        specialInstructions: item.specialInstructions,
      };
    });

    const order = await this.prisma.order.create({
      data: {
        tableId: dto.tableId,
        userId,
        total,
        status: 'PENDING',
        items: { create: items },
      },
      include: { items: true },
    });
    await this.orderQueue.add('place', { orderId: order.id, tableId: order.tableId, userId });
    return { ...order, total: Number(order.total) };
  }

  list() {
    return this.prisma.order.findMany({
      where: { status: { not: 'SERVED' } },
      orderBy: { createdAt: 'asc' },
      include: { items: true },
    });
  }

  forTable(tableId: string) {
    return this.prisma.order.findMany({
      where: { tableId },
      orderBy: { createdAt: 'desc' },
      include: { items: true },
    });
  }

  async status(orderId: string) {
    const cached = await this.cache.getJson<{ status: OrderStatus }>(REDIS_KEYS.orderStatus(orderId));
    if (cached) return cached;
    const order = await this.prisma.order.findUnique({ where: { id: orderId }, select: { status: true } });
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  async updateStatus(orderId: string, status: OrderStatus) {
    const order = await this.prisma.order.update({
      where: { id: orderId },
      data: { status },
      select: { id: true, tableId: true, status: true },
    });
    await this.cache.setJson(REDIS_KEYS.orderStatus(orderId), { status }, 3600);
    this.realtime.emitToRoom(SOCKET_ROOMS.table(order.tableId), EVENTS.ORDER_STATUS_UPDATED, order);
    return order;
  }
}
```

#### `apps/api/src/orders/processors/order-placement.processor.ts`
**Contains:** `order-placement` worker: confirm, emit events, push kitchen ticket.

```ts
import { Processor, WorkerHost } from '@nestjs/bullmq';
import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import type { Job, Queue } from 'bullmq';
import { EVENTS, QUEUE_NAMES, REDIS_KEYS, SOCKET_ROOMS } from '@rf/shared';
import { PrismaService } from '../../prisma/prisma.service';
import { CacheService } from '../../cache/cache.service';
import { RealtimeService } from '../../realtime/realtime.service';

interface OrderPlacementPayload {
  orderId: string;
  tableId: string;
  userId: string;
}

@Injectable()
@Processor(QUEUE_NAMES.ORDER_PLACEMENT)
export class OrderPlacementProcessor extends WorkerHost {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
    private readonly realtime: RealtimeService,
    @InjectQueue(QUEUE_NAMES.KITCHEN_TICKET) private readonly kitchenQueue: Queue,
  ) {
    super();
  }

  async process(job: Job<OrderPlacementPayload>) {
    const order = await this.prisma.order.update({
      where: { id: job.data.orderId },
      data: { status: 'CONFIRMED' },
      include: { items: true },
    });
    const room = SOCKET_ROOMS.table(order.tableId);
    this.realtime.emitToRoom(room, EVENTS.ORDER_NEW, order);
    this.realtime.emitToRoom(room, EVENTS.ORDER_STATUS_UPDATED, {
      orderId: order.id,
      status: order.status,
    });
    await this.cache.setJson(REDIS_KEYS.orderStatus(order.id), { status: order.status }, 3600);
    await this.kitchenQueue.add('ticket', { orderId: order.id });
  }
}
```

#### `apps/api/src/orders/orders.controller.ts`
**Contains:** customer place-order and staff order queries/status patch.

```ts
import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import type { AuthUser } from '@rf/shared';
import { OrdersService } from './orders.service';
import type { CreateOrderDto } from './dto/create-order.dto';
import type { UpdateOrderStatusDto } from './dto/update-order-status.dto';

@Controller()
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Roles('CUSTOMER')
  @Post('api/orders')
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateOrderDto) {
    return this.orders.create(user.id, dto);
  }

  @Roles('STAFF', 'WAITER', 'CHEF')
  @Get('api/orders')
  all() {
    return this.orders.list();
  }

  @Roles('STAFF', 'WAITER', 'CHEF')
  @Get('api/orders/table/:tableId')
  forTable(@Param('tableId') tableId: string) {
    return this.orders.forTable(tableId);
  }

  @Roles('STAFF', 'WAITER', 'CHEF')
  @Get('api/orders/:id/status')
  status(@Param('id') id: string) {
    return this.orders.status(id);
  }

  @Roles('STAFF', 'CHEF')
  @Patch('api/orders/:id/status')
  update(@Param('id') id: string, @Body() dto: UpdateOrderStatusDto) {
    return this.orders.updateStatus(id, dto.status);
  }
}
```

#### `apps/api/src/orders/orders.module.ts`
**Contains:** orders providers and the placement worker.

```ts
import { Module } from '@nestjs/common';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { OrderPlacementProcessor } from './processors/order-placement.processor';

@Module({
  controllers: [OrdersController],
  providers: [OrdersService, OrderPlacementProcessor],
  exports: [OrdersService],
})
export class OrdersModule {}
```

#### `apps/api/src/kitchen/processors/kitchen-ticket.processor.ts`
**Contains:** `kitchen-ticket` worker: broadcast ticket and mark PREPARING.

```ts
import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import type { Job } from 'bullmq';
import { EVENTS, QUEUE_NAMES, REDIS_KEYS, SOCKET_ROOMS } from '@rf/shared';
import { PrismaService } from '../../prisma/prisma.service';
import { CacheService } from '../../cache/cache.service';
import { RealtimeService } from '../../realtime/realtime.service';

@Injectable()
@Processor(QUEUE_NAMES.KITCHEN_TICKET)
export class KitchenTicketProcessor extends WorkerHost {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
    private readonly realtime: RealtimeService,
  ) {
    super();
  }

  async process(job: Job<{ orderId: string }>) {
    const order = await this.prisma.order.findUniqueOrThrow({
      where: { id: job.data.orderId },
      include: { items: { include: { menu: true } } },
    });
    this.realtime.emitToRoom(SOCKET_ROOMS.kitchen, EVENTS.KITCHEN_TICKET_NEW, {
      orderId: order.id,
      items: order.items,
    });
    await this.prisma.order.update({ where: { id: order.id }, data: { status: 'PREPARING' } });
    await this.cache.setJson(REDIS_KEYS.orderStatus(order.id), { status: 'PREPARING' }, 3600);
    this.realtime.emitToRoom(SOCKET_ROOMS.table(order.tableId), EVENTS.ORDER_STATUS_UPDATED, {
      orderId: order.id,
      status: 'PREPARING',
    });
  }
}
```

#### `apps/api/src/kitchen/kitchen.controller.ts`
**Contains:** chef ticket listing, status patch and completion.

```ts
import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { Roles } from '../common/decorators/roles.decorator';
import { OrdersService } from '../orders/orders.service';
import type { UpdateOrderStatusDto } from '../orders/dto/update-order-status.dto';

@Controller()
export class KitchenController {
  constructor(private readonly orders: OrdersService) {}

  @Roles('CHEF', 'STAFF')
  @Get('chef/tickets')
  tickets() {
    return this.orders.list();
  }

  @Roles('CHEF', 'STAFF')
  @Patch('chef/orders/:id/status')
  status(@Param('id') id: string, @Body() dto: UpdateOrderStatusDto) {
    return this.orders.updateStatus(id, dto.status);
  }

  @Roles('CHEF', 'STAFF')
  @Post('chef/orders/:id/complete')
  complete(@Param('id') id: string) {
    return this.orders.updateStatus(id, 'READY');
  }
}
```

#### `apps/api/src/kitchen/kitchen.module.ts`
**Contains:** kitchen providers and ticket worker.

```ts
import { Module } from '@nestjs/common';
import { KitchenController } from './kitchen.controller';
import { KitchenTicketProcessor } from './processors/kitchen-ticket.processor';

@Module({ controllers: [KitchenController], providers: [KitchenTicketProcessor] })
export class KitchenModule {}
```

#### `apps/api/src/waiter/waiter.service.ts`
**Contains:** waiter assignment/delivery and broadcast waiter calls.

```ts
import { Injectable } from '@nestjs/common';
import { EVENTS, SOCKET_ROOMS } from '@rf/shared';
import { PrismaService } from '../prisma/prisma.service';
import { RealtimeService } from '../realtime/realtime.service';
import { OrdersService } from '../orders/orders.service';
import { IsString, MaxLength } from 'class-validator';

export class CallWaiterDto {
  @IsString() tableId!: string;
  @IsString() @MaxLength(300) message!: string;
}

@Injectable()
export class WaiterService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly realtime: RealtimeService,
    private readonly orders: OrdersService,
  ) {}

  listOrders() {
    return this.orders.list();
  }

  async assign(orderId: string, waiterId: string) {
    const order = await this.prisma.order.update({
      where: { id: orderId },
      data: { assignedWaiterId: waiterId },
    });
    this.realtime.emitToRoom(SOCKET_ROOMS.waiter(waiterId), EVENTS.ORDER_STATUS_UPDATED, order);
    return order;
  }

  async deliver(orderId: string) {
    return this.orders.updateStatus(orderId, 'SERVED');
  }

  async callWaiter(userId: string, dto: CallWaiterDto) {
    const waiters = await this.prisma.user.findMany({
      where: { role: 'WAITER' },
      select: { id: true },
    });
    await Promise.all(
      waiters.map((waiter) =>
        this.prisma.notification.create({
          data: {
            recipientId: waiter.id,
            type: EVENTS.CALL_WAITER,
            payload: { tableId: dto.tableId, message: dto.message, userId },
          },
        }),
      ),
    );
    waiters.forEach((waiter) =>
      this.realtime.emitToRoom(SOCKET_ROOMS.waiter(waiter.id), EVENTS.CALL_WAITER, {
        tableId: dto.tableId,
        message: dto.message,
        userId,
      }),
    );
    return { deliveredTo: waiters.length };
  }
}
```

#### `apps/api/src/waiter/waiter.controller.ts`
**Contains:** documented call-waiter and waiter order routes.

```ts
import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import type { AuthUser } from '@rf/shared';
import { CallWaiterDto, WaiterService } from './waiter.service';

@Controller()
export class WaiterController {
  constructor(private readonly waiter: WaiterService) {}

  @Roles('CUSTOMER')
  @Post('call-waiter')
  call(@CurrentUser() user: AuthUser, @Body() dto: CallWaiterDto) {
    return this.waiter.callWaiter(user.id, dto);
  }

  @Roles('WAITER', 'STAFF')
  @Get('waiter/orders')
  orders() {
    return this.waiter.listOrders();
  }

  @Roles('WAITER')
  @Post('waiter/orders/:id/assign')
  assign(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.waiter.assign(id, user.id);
  }

  @Roles('WAITER')
  @Post('waiter/orders/:id/deliver')
  deliver(@Param('id') id: string) {
    return this.waiter.deliver(id);
  }
}
```

#### `apps/api/src/waiter/waiter.module.ts`
**Contains:** waiter providers.

```ts
import { Module } from '@nestjs/common';
import { WaiterController } from './waiter.controller';
import { WaiterService } from './waiter.service';

@Module({ controllers: [WaiterController], providers: [WaiterService] })
export class WaiterModule {}
```

#### `apps/api/src/rewards/rewards.service.ts`
**Contains:** reward reads and the point/ledger update used by the worker.

```ts
import { Injectable } from '@nestjs/common';
import { CACHE_TTL, REDIS_KEYS, EVENTS, type RewardJobPayload } from '@rf/shared';
import { computeRewardPoints } from '@rf/shared';
import { PrismaService } from '../prisma/prisma.service';
import { CacheService } from '../cache/cache.service';
import { RealtimeService } from '../realtime/realtime.service';

@Injectable()
export class RewardsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
    private readonly realtime: RealtimeService,
  ) {}

  async getForUser(userId: string) {
    const key = REDIS_KEYS.rewards(userId);
    const cached = await this.cache.getJson<unknown>(key);
    if (cached) return cached;
    const [user, rewards] = await Promise.all([
      this.prisma.user.findUniqueOrThrow({ where: { id: userId }, select: { points: true } }),
      this.prisma.reward.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } }),
    ]);
    const view = { points: user.points, rewards };
    await this.cache.setJson(key, view, CACHE_TTL.notifications);
    return view;
  }

  async apply(input: RewardJobPayload) {
    const points = computeRewardPoints({
      gameType: input.gameType,
      score: input.score,
      won: input.won,
      durationMs: input.durationMs,
      wrongAnswers: input.wrongAnswers,
    });

    const result = await this.prisma.$transaction(async (tx) => {
      const reward = await tx.reward.create({
        data: {
          userId: input.userId,
          points,
          type: 'GAME',
          description: `${input.gameType} session ${input.sessionId}`,
        },
      });
      const user = await tx.user.update({
        where: { id: input.userId },
        data: { points: { increment: points } },
        select: { points: true },
      });
      await tx.gameSession.update({
        where: { id: input.sessionId },
        data: {
          endedAt: new Date(),
          score: input.score,
          durationMs: input.durationMs ?? 0,
          won: input.won ?? false,
          wrongAnswers: input.wrongAnswers ?? 0,
        },
      });
      return { reward, totalPoints: user.points };
    });

    await this.cache.del(REDIS_KEYS.rewards(input.userId));
    this.realtime.emitToUser(input.userId, EVENTS.REWARD_UPDATED, {
      newPoints: points,
      totalPoints: result.totalPoints,
      newReward: result.reward,
    });
    return result;
  }
}
```

#### `apps/api/src/rewards/processors/reward-calculation.processor.ts`
**Contains:** `reward-calculation` worker consuming submitted game scores.

```ts
import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import type { Job } from 'bullmq';
import { QUEUE_NAMES, type RewardJobPayload } from '@rf/shared';
import { RewardsService } from '../rewards.service';

@Injectable()
@Processor(QUEUE_NAMES.REWARD_CALCULATION)
export class RewardCalculationProcessor extends WorkerHost {
  constructor(private readonly rewards: RewardsService) {
    super();
  }

  async process(job: Job<RewardJobPayload>) {
    await this.rewards.apply(job.data);
  }
}
```

#### `apps/api/src/rewards/rewards.controller.ts`
**Contains:** documented rewards read endpoint with self-or-staff access.

```ts
import { Controller, ForbiddenException, Get, Param } from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthUser } from '@rf/shared';
import { RewardsService } from './rewards.service';

@Controller()
export class RewardsController {
  constructor(private readonly rewards: RewardsService) {}

  @Get('rewards/:userId')
  get(@Param('userId') userId: string, @CurrentUser() user: AuthUser) {
    if (user.role === 'CUSTOMER' && user.id !== userId) throw new ForbiddenException();
    return this.rewards.getForUser(userId);
  }
}
```

#### `apps/api/src/rewards/rewards.module.ts`
**Contains:** rewards providers and worker.

```ts
import { Module } from '@nestjs/common';
import { RewardsController } from './rewards.controller';
import { RewardsService } from './rewards.service';
import { RewardCalculationProcessor } from './processors/reward-calculation.processor';

@Module({
  controllers: [RewardsController],
  providers: [RewardsService, RewardCalculationProcessor],
  exports: [RewardsService],
})
export class RewardsModule {}
```

#### `apps/api/src/games/dto/start-game.dto.ts`
**Contains:** game start input; `tableId` links the session to a table.

```ts
import { IsIn, IsString } from 'class-validator';
import { GAME_TYPES } from '@rf/shared';

export class StartGameDto {
  @IsString() @IsIn([...GAME_TYPES]) gameType!: (typeof GAME_TYPES)[number];
  @IsString() tableId!: string;
}
```

#### `apps/api/src/games/dto/submit-game.dto.ts`
**Contains:** score submission input; `sessionId` is optional for the documented two-field body.

```ts
import { IsIn, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { GAME_TYPES } from '@rf/shared';

export class SubmitGameDto {
  @IsString() @IsIn([...GAME_TYPES]) gameType!: (typeof GAME_TYPES)[number];
  @IsInt() @Min(0) score!: number;
  @IsOptional() @IsString() sessionId?: string;
}
```

#### `apps/api/src/games/dto/game-move.dto.ts`
**Contains:** validated move payload used by both HTTP and Socket.IO.

```ts
import { IsBoolean, IsInt, IsNumber, IsObject, IsOptional, IsString, Min } from 'class-validator';

export class GameMoveDto {
  @IsString() sessionId!: string;
  @IsObject() action!: {
    points?: number;
    won?: boolean;
    wrong?: boolean;
    [key: string]: unknown;
  };
}
```

#### `apps/api/src/games/games.service.ts`
**Contains:** session creation, Redis game state, move validation with rate limit, and reward enqueue.

```ts
import { ForbiddenException, HttpException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import type { Queue } from 'bullmq';
import {
  CACHE_TTL,
  DB_GAME_TYPE,
  EVENTS,
  QUEUE_NAMES,
  REDIS_KEYS,
  type GameMoveAction,
  type GameState,
  type GameType,
  type RewardJobPayload,
} from '@rf/shared';
import { PrismaService } from '../prisma/prisma.service';
import { CacheService } from '../cache/cache.service';
import { RealtimeService } from '../realtime/realtime.service';
import { allowMove } from '../common/rate-limit';
import type { StartGameDto } from './dto/start-game.dto';
import type { SubmitGameDto } from './dto/submit-game.dto';
import type { GameMoveDto } from './dto/game-move.dto';

@Injectable()
export class GamesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
    private readonly realtime: RealtimeService,
    @InjectQueue(QUEUE_NAMES.REWARD_CALCULATION) private readonly rewardQueue: Queue,
  ) {}

  async start(userId: string, dto: StartGameDto) {
    const session = await this.prisma.gameSession.create({
      data: {
        userId,
        tableId: dto.tableId,
        gameType: DB_GAME_TYPE[dto.gameType] as never,
      },
    });
    const state: GameState = { score: 0, startedAt: Date.now(), moves: 0 };
    await this.cache.setJson(REDIS_KEYS.game(session.id), state, CACHE_TTL.game);
    return { sessionId: session.id, gameType: dto.gameType };
  }

  async move(userId: string, dto: GameMoveDto) {
    const session = await this.prisma.gameSession.findUnique({ where: { id: dto.sessionId } });
    if (!session) throw new NotFoundException('Game session not found');
    if (session.userId !== userId) throw new ForbiddenException('Session belongs to another user');
    if (!allowMove(userId)) throw new HttpException('Too many moves', 429);

    const key = REDIS_KEYS.game(session.id);
    const state =
      (await this.cache.getJson<GameState>(key)) ?? { score: 0, startedAt: Date.now(), moves: 0 };
    const action = dto.action as GameMoveAction;
    state.moves += 1;
    state.score = Math.max(0, state.score + (action.points ?? 0));
    if (action.wrong) {
      state.score = Math.max(0, state.score - 1);
      state.wrongAnswers = (state.wrongAnswers ?? 0) + 1;
    }
    if (action.won) state.won = true;
    await this.cache.setJson(key, state, CACHE_TTL.game);

    this.realtime.emitToUser(userId, EVENTS.GAME_SCORE_UPDATE, {
      sessionId: session.id,
      score: state.score,
      timestamp: Date.now(),
    });
    return { score: state.score };
  }

  async submit(userId: string, dto: SubmitGameDto) {
    const session = dto.sessionId
      ? await this.prisma.gameSession.findUnique({ where: { id: dto.sessionId } })
      : await this.prisma.gameSession.findFirst({
          where: { userId, endedAt: null, gameType: DB_GAME_TYPE[dto.gameType] as never },
          orderBy: { startedAt: 'desc' },
        });
    if (!session) throw new NotFoundException('Open game session not found');
    if (session.userId !== userId) throw new ForbiddenException('Session belongs to another user');

    const state = (await this.cache.getJson<GameState>(REDIS_KEYS.game(session.id))) ?? {
      score: 0,
      startedAt: session.startedAt.getTime(),
      moves: 0,
    };
    const payload: RewardJobPayload = {
      userId,
      sessionId: session.id,
      gameType: dto.gameType as GameType,
      score: dto.score,
      durationMs: Date.now() - state.startedAt,
      won: state.won ?? false,
      wrongAnswers: state.wrongAnswers ?? 0,
    };
    await this.rewardQueue.add('calculate', payload);
    return { queued: true, sessionId: session.id };
  }
}
```

#### `apps/api/src/games/games.controller.ts`
**Contains:** `/games/start`, `/games/move` and `/games/submit`.

```ts
import { Body, Controller, Post } from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthUser } from '@rf/shared';
import { GamesService } from './games.service';
import type { StartGameDto } from './dto/start-game.dto';
import type { SubmitGameDto } from './dto/submit-game.dto';
import type { GameMoveDto } from './dto/game-move.dto';

@Controller()
export class GamesController {
  constructor(private readonly games: GamesService) {}

  @Post('games/start')
  start(@CurrentUser() user: AuthUser, @Body() dto: StartGameDto) {
    return this.games.start(user.id, dto);
  }

  @Post('games/move')
  move(@CurrentUser() user: AuthUser, @Body() dto: GameMoveDto) {
    return this.games.move(user.id, dto);
  }

  @Post('games/submit')
  submit(@CurrentUser() user: AuthUser, @Body() dto: SubmitGameDto) {
    return this.games.submit(user.id, dto);
  }
}
```

#### `apps/api/src/games/games.module.ts`
**Contains:** games providers; `forwardRef` closes the realtime loop.

```ts
import { forwardRef, Module } from '@nestjs/common';
import { GamesController } from './games.controller';
import { GamesService } from './games.service';
import { RealtimeModule } from '../realtime/realtime.module';

@Module({
  imports: [forwardRef(() => RealtimeModule)],
  controllers: [GamesController],
  providers: [GamesService],
  exports: [GamesService],
})
export class GamesModule {}
```

#### `apps/api/src/notifications/notifications.service.ts`
**Contains:** notification reads, read flags and 24h Redis cache.

```ts
import { Injectable } from '@nestjs/common';
import { CACHE_TTL, REDIS_KEYS } from '@rf/shared';
import { PrismaService } from '../prisma/prisma.service';
import { CacheService } from '../cache/cache.service';

@Injectable()
export class NotificationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
  ) {}

  async list(userId: string) {
    const key = REDIS_KEYS.notifications(userId);
    const cached = await this.cache.getJson<unknown>(key);
    if (cached) return cached;
    const items = await this.prisma.notification.findMany({
      where: { recipientId: userId },
      orderBy: { createdAt: 'desc' },
    });
    await this.cache.setJson(key, items, CACHE_TTL.notifications);
    return items;
  }

  async markRead(userId: string, id: string) {
    const item = await this.prisma.notification.updateMany({
      where: { id, recipientId: userId },
      data: { read: true },
    });
    await this.cache.del(REDIS_KEYS.notifications(userId));
    return { updated: item.count };
  }
}
```

#### `apps/api/src/notifications/notifications.controller.ts`
**Contains:** notification list and mark-read routes.

```ts
import { Controller, Get, Param, Patch } from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthUser } from '@rf/shared';
import { NotificationsService } from './notifications.service';

@Controller('api/notifications')
export class NotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

  @Get()
  list(@CurrentUser() user: AuthUser) {
    return this.notifications.list(user.id);
  }

  @Patch(':id/read')
  read(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.notifications.markRead(user.id, id);
  }
}
```

#### `apps/api/src/notifications/notifications.module.ts`
**Contains:** notification providers.

```ts
import { Module } from '@nestjs/common';
import { NotificationsController } from './notifications.controller';
import { NotificationsService } from './notifications.service';

@Module({
  controllers: [NotificationsController],
  providers: [NotificationsService],
})
export class NotificationsModule {}
```

#### `apps/api/src/health/health.controller.ts`
**Contains:** public readiness probe.

```ts
import { Controller, Get } from '@nestjs/common';
import { Public } from '../common/decorators/public.decorator';

@Controller('api/health')
export class HealthController {
  @Public()
  @Get()
  check() {
    return { status: 'ok', uptime: process.uptime(), timestamp: new Date().toISOString() };
  }
}
```

#### `apps/api/src/health/health.module.ts`
**Contains:** health controller registration.

```ts
import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';

@Module({ controllers: [HealthController] })
export class HealthModule {}
```

#### `apps/api/test/games.service.spec.ts`
**Contains:** one runnable check that moves validate ownership and rate-limit.

```ts
import { GamesService } from '../src/games/games.service';
import { allowMove } from '../src/common/rate-limit';

describe('game moves', () => {
  it('allows bursts up to ten per second then blocks', () => {
    const user = 'rate-limit-test-user';
    for (let i = 0; i < 10; i++) expect(allowMove(user)).toBe(true);
    expect(allowMove(user)).toBe(false);
  });

  it('rejects a session owned by another user', async () => {
    const prisma = {
      gameSession: { findUnique: async () => ({ id: 's1', userId: 'owner' }) },
    } as never;
    const service = new GamesService(prisma, {} as never, {} as never, {} as never);
    await expect(service.move('intruder', { sessionId: 's1', action: {} })).rejects.toThrow(
      'Session belongs to another user',
    );
  });
});
```

### 2.5 Web (Next.js 14 App Router)

#### `apps/web/package.json`
**Contains:** Next.js, Tailwind, Redux Toolkit and socket client dependencies.

```json
{
  "name": "web",
  "private": true,
  "scripts": {
    "dev": "next dev -p 3000",
    "build": "next build",
    "start": "next start -p 3000",
    "lint": "next lint",
    "test": "jest --passWithNoTests"
  },
  "dependencies": {
    "@reduxjs/toolkit": "^2.2.7",
    "next": "14.2.5",
    "react": "18.3.1",
    "react-dom": "18.3.1",
    "react-redux": "^9.1.2",
    "socket.io-client": "^4.17.3"
  },
  "devDependencies": {
    "@testing-library/react": "^16.0.0",
    "@types/jest": "^29.5.12",
    "@types/node": "^20.14.10",
    "@types/react": "^18.3.3",
    "autoprefixer": "^10.4.19",
    "jest": "^29.7.0",
    "jest-environment-jsdom": "^29.7.0",
    "postcss": "^8.4.40",
    "tailwindcss": "^3.4.7",
    "ts-jest": "^29.2.4",
    "typescript": "^5.5.4"
  },
  "jest": {
    "preset": "ts-jest",
    "testEnvironment": "jsdom",
    "moduleNameMapper": { "^@/(.*)$": "<rootDir>/src/$1" }
  }
}
```

#### `apps/web/Dockerfile`
**Contains:** standalone Next.js image build.

```dockerfile
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
COPY apps/web/package.json apps/web/
COPY packages/shared/package.json packages/shared/
RUN npm ci

FROM node:20-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN mkdir -p apps/web/public && npm run build -w apps/web

FROM node:20-alpine AS run
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/apps/web/.next/standalone ./
COPY --from=build /app/apps/web/.next/static ./apps/web/.next/static
EXPOSE 3000
CMD ["node", "apps/web/server.js"]
```

#### `apps/web/next.config.mjs`
**Contains:** standalone output for Docker.

```js
const nextConfig = { output: 'standalone' };

export default nextConfig;
```

#### `apps/web/postcss.config.mjs`
**Contains:** Tailwind PostCSS pipeline.

```js
export default { plugins: { tailwindcss: {}, autoprefixer: {} } };
```

#### `apps/web/tailwind.config.ts`
**Contains:** Tailwind content globs and theme.

```ts
import type { Config } from 'tailwindcss';

export default {
  content: ['./src/**/*.{ts,tsx}'],
  theme: { extend: {} },
  plugins: [],
} satisfies Config;
```

#### `apps/web/tsconfig.json`
**Contains:** Next.js TypeScript config with the `@/` alias.

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "ES2022"],
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "skipLibCheck": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./src/*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

#### `apps/web/src/app/globals.css`
**Contains:** Tailwind layers and base colors.

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  color-scheme: light;
}

body {
  @apply bg-stone-50 text-stone-900;
}
```

#### `apps/web/src/app/layout.tsx`
**Contains:** root layout with Redux providers.

```tsx
import type { Metadata } from 'next';
import './globals.css';
import { Providers } from '@/components/providers';

export const metadata: Metadata = {
  title: 'Restaurant Fun',
  description: 'Scan, order, play and earn rewards while you wait.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
```

#### `apps/web/src/components/providers.tsx`
**Contains:** client-side Redux provider.

```tsx
'use client';

import { Provider } from 'react-redux';
import { store } from '@/store';

export function Providers({ children }: { children: React.ReactNode }) {
  return <Provider store={store}>{children}</Provider>;
}
```

#### `apps/web/src/types/index.ts`
**Contains:** UI-facing domain types.

```ts
export type Role = 'CUSTOMER' | 'WAITER' | 'CHEF' | 'STAFF';
export type GameType = 'tic-tac-toe' | 'memory' | 'trivia' | 'word-scramble';
export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'READY' | 'SERVED' | 'CANCELLED';

export interface AuthUser {
  id: string;
  role: Role;
  tableId?: string;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  spiceLevel: number;
  allergyInfo: string[];
  isDeal: boolean;
  available: boolean;
}

export interface OrderItem {
  id: string;
  menuId: string;
  quantity: number;
  unitPrice: number;
  specialInstructions?: string;
}

export interface Order {
  id: string;
  tableId: string;
  status: OrderStatus;
  total: number;
  items: OrderItem[];
  createdAt: string;
}

export interface Reward {
  id: string;
  points: number;
  type: string;
  description?: string;
  redeemed: boolean;
  createdAt: string;
}

export interface GameMoveAction {
  points?: number;
  won?: boolean;
  wrong?: boolean;
  [key: string]: unknown;
}
```

#### `apps/web/src/lib/api.ts`
**Contains:** cookie-aware fetch wrapper.

```ts
const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${BASE}${path}`, {
    ...init,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(init.headers ?? {}) },
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { message?: string | string[] };
    throw new Error(Array.isArray(body.message) ? body.message.join(', ') : body.message ?? `HTTP ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export const get = <T>(path: string) => api<T>(path);
export const post = <T>(path: string, body: unknown) =>
  api<T>(path, { method: 'POST', body: JSON.stringify(body) });
export const patch = <T>(path: string, body: unknown) =>
  api<T>(path, { method: 'PATCH', body: JSON.stringify(body) });
```

#### `apps/web/src/lib/socket.ts`
**Contains:** single Socket.IO client instance.

```ts
'use client';

import { io, type Socket } from 'socket.io-client';

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    socket = io(process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001', {
      withCredentials: true,
      transports: ['websocket'],
    });
  }
  return socket;
}
```

#### `apps/web/src/lib/i18n.ts`
**Contains:** simple locale string lookup.

```ts
import en from '@/locales/en.json';

export const strings = en;

export function t(key: keyof typeof en): string {
  return en[key];
}
```

#### `apps/web/src/lib/utils.ts`
**Contains:** class joiner, price formatter and spice label.

```ts
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

export function formatPrice(value: number): string {
  return `$${value.toFixed(2)}`;
}

const SPICE = ['Mild', 'Warm', 'Spicy', 'Hot', 'Fiery', 'Inferno'];

export function spiceLabel(level: number): string {
  return SPICE[Math.max(0, Math.min(5, level))];
}
```

#### `apps/web/src/locales/en.json`
**Contains:** all UI strings used by the pages.

```json
{
  "scanPrompt": "Enter the number on your table card",
  "menuTitle": "Menu",
  "callWaiter": "Call a waiter",
  "playGame": "Play a game",
  "rewards": "Rewards",
  "orderSummary": "Your order",
  "placeOrder": "Place order",
  "staffOrders": "All orders",
  "chefBoard": "Kitchen tickets",
  "waiterBoard": "Waiter orders",
  "ticTacToe": "Tic-Tac-Toe",
  "memory": "Memory Match",
  "trivia": "Trivia Quiz",
  "wordScramble": "Word Scramble"
}
```

#### `apps/web/src/store/index.ts`
**Contains:** Redux store assembly.

```ts
import { configureStore } from '@reduxjs/toolkit';
import auth from './slices/authSlice';
import menu from './slices/menuSlice';
import order from './slices/orderSlice';
import game from './slices/gameSlice';
import reward from './slices/rewardSlice';

export const store = configureStore({
  reducer: { auth, menu, order, game, reward },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
```

#### `apps/web/src/store/hooks.ts`
**Contains:** typed Redux hooks.

```ts
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from './index';

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
```

#### `apps/web/src/store/slices/authSlice.ts`
**Contains:** login/register/me thunks and auth state.

```ts
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { get, post } from '@/lib/api';
import type { AuthUser } from '@/types';

interface AuthState {
  user: AuthUser | null;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = { user: null, loading: false, error: null };

export const login = createAsyncThunk('auth/login', async (body: { email: string; password: string }) => {
  await post('/api/auth/login', body);
  return get<AuthUser>('/api/auth/me');
});

export const register = createAsyncThunk(
  'auth/register',
  async (body: { name: string; email: string; password: string }) => {
    await post('/api/auth/register', body);
    return get<AuthUser>('/api/auth/me');
  },
);

export const fetchMe = createAsyncThunk('auth/me', async () => {
  try {
    return await get<AuthUser>('/api/auth/me');
  } catch {
    return null;
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearUser(state) {
      state.user = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addMatcher(
        (action) => action.type.startsWith('auth/') && action.type.endsWith('/pending'),
        (state) => {
          state.loading = true;
          state.error = null;
        },
      )
      .addMatcher(
        (action) => action.type.startsWith('auth/') && action.type.endsWith('/fulfilled'),
        (state, action) => {
          state.loading = false;
          state.user = (action.payload as AuthUser | null) ?? state.user;
        },
      )
      .addMatcher(
        (action) => action.type.startsWith('auth/') && action.type.endsWith('/rejected'),
        (state, action) => {
          state.loading = false;
          state.error = action.error.message ?? 'Authentication failed';
        },
      );
  },
});

export const { clearUser } = authSlice.actions;
export default authSlice.reducer;
```

#### `apps/web/src/store/slices/menuSlice.ts`
**Contains:** menu fetch state.

```ts
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { get } from '@/lib/api';
import type { MenuItem } from '@/types';

interface MenuState {
  items: MenuItem[];
  loading: boolean;
  error: string | null;
}

const initialState: MenuState = { items: [], loading: false, error: null };

export const fetchMenu = createAsyncThunk('menu/fetch', async (tableId: string) => {
  const data = await get<{ tableId: string; items: MenuItem[] }>(`/menu/${tableId}`);
  return data.items;
});

const menuSlice = createSlice({
  name: 'menu',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchMenu.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchMenu.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchMenu.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? 'Could not load menu';
      });
  },
});

export default menuSlice.reducer;
```

#### `apps/web/src/store/slices/orderSlice.ts`
**Contains:** cart, order placement and live status.

```ts
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { post } from '@/lib/api';
import type { Order, OrderStatus } from '@/types';

export interface CartLine {
  menuId: string;
  quantity: number;
  specialInstructions?: string;
  name?: string;
  price?: number;
}

interface OrderState {
  cart: CartLine[];
  activeOrder: Order | null;
  status: OrderStatus | null;
  placing: boolean;
}

const initialState: OrderState = { cart: [], activeOrder: null, status: null, placing: false };

export const placeOrder = createAsyncThunk(
  'order/place',
  async ({ tableId }: { tableId: string }, { getState }) => {
    const state = getState() as { order: OrderState };
    return post<Order>('/api/orders', {
      tableId,
      items: state.order.cart.map((line) => ({
        menuId: line.menuId,
        quantity: line.quantity,
        specialInstructions: line.specialInstructions,
      })),
    });
  },
);

const orderSlice = createSlice({
  name: 'order',
  initialState,
  reducers: {
    addToCart(state, action: { payload: CartLine }) {
      const existing = state.cart.find((line) => line.menuId === action.payload.menuId);
      if (existing) existing.quantity += action.payload.quantity;
      else state.cart.push(action.payload);
    },
    removeFromCart(state, action: { payload: string }) {
      state.cart = state.cart.filter((line) => line.menuId !== action.payload);
    },
    clearCart(state) {
      state.cart = [];
    },
    setActiveOrder(state, action: { payload: Order }) {
      state.activeOrder = action.payload;
      state.status = action.payload.status;
    },
    setStatus(state, action: { payload: OrderStatus }) {
      state.status = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(placeOrder.pending, (state) => {
        state.placing = true;
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.placing = false;
        state.activeOrder = action.payload;
        state.status = action.payload.status;
        state.cart = [];
      })
      .addCase(placeOrder.rejected, (state) => {
        state.placing = false;
      });
  },
});

export const { addToCart, removeFromCart, clearCart, setActiveOrder, setStatus } = orderSlice.actions;
export default orderSlice.reducer;
```

#### `apps/web/src/store/slices/gameSlice.ts`
**Contains:** active game session and score state.

```ts
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { GameType } from '@/types';

interface GameSliceState {
  sessionId: string | null;
  gameType: GameType;
  score: number;
  updatedAt: number | null;
}

const initialState: GameSliceState = {
  sessionId: null,
  gameType: 'tic-tac-toe',
  score: 0,
  updatedAt: null,
};

const gameSlice = createSlice({
  name: 'game',
  initialState,
  reducers: {
    setSession(state, action: PayloadAction<{ sessionId: string; gameType: GameType }>) {
      state.sessionId = action.payload.sessionId;
      state.gameType = action.payload.gameType;
      state.score = 0;
    },
    setScore(state, action: PayloadAction<{ score: number; timestamp: number }>) {
      state.score = action.payload.score;
      state.updatedAt = action.payload.timestamp;
    },
    resetGame(state) {
      state.sessionId = null;
      state.score = 0;
    },
  },
});

export const { setSession, setScore, resetGame } = gameSlice.actions;
export default gameSlice.reducer;
```

#### `apps/web/src/store/slices/rewardSlice.ts`
**Contains:** reward balance fetch state.

```ts
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { get } from '@/lib/api';
import type { Reward } from '@/types';

interface RewardState {
  points: number;
  rewards: Reward[];
  loading: boolean;
}

const initialState: RewardState = { points: 0, rewards: [], loading: false };

export const fetchRewards = createAsyncThunk('reward/fetch', async (userId: string) => {
  return get<{ points: number; rewards: Reward[] }>(`/rewards/${userId}`);
});

const rewardSlice = createSlice({
  name: 'reward',
  initialState,
  reducers: {
    applyRewardUpdate(state, action: { payload: { newPoints: number; totalPoints: number } }) {
      state.points = action.payload.totalPoints;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRewards.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchRewards.fulfilled, (state, action) => {
        state.loading = false;
        state.points = action.payload.points;
        state.rewards = action.payload.rewards;
      });
  },
});

export const { applyRewardUpdate } = rewardSlice.actions;
export default rewardSlice.reducer;
```

#### `apps/web/src/app/page.tsx`
**Contains:** landing page with QR/table-code entry.

```tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { t } from '@/lib/i18n';

export default function Home() {
  const [code, setCode] = useState('');
  const router = useRouter();

  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="text-3xl font-bold">Restaurant Fun</h1>
      <p className="mt-2 text-stone-600">{t('scanPrompt')}</p>
      <form
        className="mt-6 flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (code.trim()) router.push(`/t/${code.trim()}`);
        }}
      >
        <input
          className="w-full rounded border border-stone-300 p-2"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          placeholder="Table code"
        />
        <button className="rounded bg-stone-900 px-4 text-white" type="submit">
          Open menu
        </button>
      </form>
      <nav className="mt-8 flex gap-4 text-sm text-stone-600">
        <a href="/login">Sign in</a>
        <a href="/staff/login">Staff</a>
        <a href="/rewards">Rewards</a>
      </nav>
    </main>
  );
}
```

#### `apps/web/src/components/auth/AuthForm.tsx`
**Contains:** shared login/register form dispatching Redux thunks.

```tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { login, register } from '@/store/slices/authSlice';

export function AuthForm({ mode = 'login', redirect = '/rewards' }: { mode?: 'login' | 'register'; redirect?: string }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const dispatch = useAppDispatch();
  const router = useRouter();
  const error = useAppSelector((state) => state.auth.error);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const result =
      mode === 'login'
        ? await dispatch(login({ email, password }))
        : await dispatch(register({ name, email, password }));
    if (!result.meta.requestStatus || result.meta.requestStatus === 'fulfilled') router.push(redirect);
  };

  return (
    <form onSubmit={submit} className="mx-auto mt-10 max-w-sm space-y-3">
      <h1 className="text-2xl font-bold">{mode === 'login' ? 'Sign in' : 'Create account'}</h1>
      {mode === 'register' && (
        <input className="w-full rounded border p-2" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
      )}
      <input className="w-full rounded border p-2" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input className="w-full rounded border p-2" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button className="w-full rounded bg-stone-900 p-2 text-white" type="submit">
        {mode === 'login' ? 'Sign in' : 'Register'}
      </button>
    </form>
  );
}
```

#### `apps/web/src/app/login/page.tsx`
**Contains:** customer login route.

```tsx
import { AuthForm } from '@/components/auth/AuthForm';

export default function LoginPage() {
  return <AuthForm mode="login" />;
}
```

#### `apps/web/src/app/register/page.tsx`
**Contains:** customer registration route.

```tsx
import { AuthForm } from '@/components/auth/AuthForm';

export default function RegisterPage() {
  return <AuthForm mode="register" />;
}
```

#### `apps/web/src/app/staff/login/page.tsx`
**Contains:** staff login route with dashboard redirect.

```tsx
import { AuthForm } from '@/components/auth/AuthForm';

export default function StaffLoginPage() {
  return <AuthForm mode="login" redirect="/staff/orders" />;
}
```

#### `apps/web/src/app/t/[tableId]/page.tsx`
**Contains:** the QR-linked table page.

```tsx
import { MenuList } from '@/components/menu/MenuList';
import { OrderSummary } from '@/components/orders/OrderSummary';
import { CallWaiterButton } from '@/components/waiter/CallWaiterButton';

export default function TablePage({ params }: { params: { tableId: string } }) {
  const tableId = params.tableId;
  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="text-2xl font-bold">Table {tableId}</h1>
      <MenuList tableId={tableId} />
      <div className="mt-6 flex flex-wrap gap-3">
        <CallWaiterButton tableId={tableId} />
        <a className="rounded border px-3 py-2" href={`/games/start?table=${tableId}`}>
          Play a game
        </a>
      </div>
      <OrderSummary tableId={tableId} />
    </main>
  );
}
```

#### `apps/web/src/components/menu/MenuList.tsx`
**Contains:** menu grid loader.

```tsx
'use client';

import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchMenu } from '@/store/slices/menuSlice';
import { MenuItemCard } from './MenuItemCard';
import { t } from '@/lib/i18n';

export function MenuList({ tableId }: { tableId: string }) {
  const dispatch = useAppDispatch();
  const { items, loading } = useAppSelector((state) => state.menu);

  useEffect(() => {
    void dispatch(fetchMenu(tableId));
  }, [tableId, dispatch]);

  if (loading) return <p className="mt-6 text-stone-500">Loading…</p>;

  return (
    <section className="mt-6">
      <h2 className="mb-3 text-xl font-semibold">{t('menuTitle')}</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <MenuItemCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}
```

#### `apps/web/src/components/menu/MenuItemCard.tsx`
**Contains:** spice/allergy display and add-to-cart button.

```tsx
'use client';

import { useAppDispatch } from '@/store/hooks';
import { addToCart } from '@/store/slices/orderSlice';
import { cn, formatPrice, spiceLabel } from '@/lib/utils';
import type { MenuItem } from '@/types';

export function MenuItemCard({ item }: { item: MenuItem }) {
  const dispatch = useAppDispatch();

  return (
    <article className="rounded-lg border border-stone-200 bg-white p-4">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold">{item.name}</h3>
        <span className="font-mono text-sm">{formatPrice(item.price)}</span>
      </div>
      <p className="mt-1 text-sm text-stone-600">{item.description}</p>
      <div className="mt-3 flex flex-wrap gap-2 text-xs">
        <span className={cn('rounded px-2 py-1', item.spiceLevel >= 4 ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800')}>
          {spiceLabel(item.spiceLevel)}
        </span>
        {item.allergyInfo.map((allergy) => (
          <span key={allergy} className="rounded bg-stone-100 px-2 py-1">
            {allergy}
          </span>
        ))}
        {item.isDeal && <span className="rounded bg-emerald-100 px-2 py-1 text-emerald-800">Deal</span>}
      </div>
      <button
        className="mt-4 rounded bg-stone-900 px-3 py-1 text-sm text-white"
        onClick={() => dispatch(addToCart({ menuId: item.id, quantity: 1, name: item.name, price: item.price }))}
      >
        Add
      </button>
    </article>
  );
}
```

#### `apps/web/src/components/waiter/CallWaiterButton.tsx`
**Contains:** POST `/call-waiter` with confirmation state.

```tsx
'use client';

import { useState } from 'react';
import { post } from '@/lib/api';
import { t } from '@/lib/i18n';

export function CallWaiterButton({ tableId }: { tableId: string }) {
  const [sent, setSent] = useState(false);

  const call = async () => {
    await post('/call-waiter', { tableId, message: 'Customer requested assistance' });
    setSent(true);
  };

  return (
    <button className="rounded border border-stone-800 px-3 py-2" onClick={call}>
      {sent ? 'Waiter notified' : t('callWaiter')}
    </button>
  );
}
```

#### `apps/web/src/components/orders/OrderStatus.tsx`
**Contains:** live order status via Socket.IO.

```tsx
'use client';

import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setStatus } from '@/store/slices/orderSlice';
import { getSocket } from '@/lib/socket';
import type { OrderStatus } from '@/types';

export function OrderStatus() {
  const status = useAppSelector((state) => state.order.status);
  const dispatch = useAppDispatch();

  useEffect(() => {
    const socket = getSocket();
    const handler = (payload: { status: OrderStatus }) => dispatch(setStatus(payload.status));
    socket.on('order:status:updated', handler);
    return () => {
      socket.off('order:status:updated', handler);
    };
  }, [dispatch]);

  return <span className="rounded bg-stone-200 px-2 py-1 text-sm">{status ?? 'No active order'}</span>;
}
```

#### `apps/web/src/components/orders/OrderSummary.tsx`
**Contains:** cart totals, placement and status display.

```tsx
'use client';

import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { placeOrder, removeFromCart } from '@/store/slices/orderSlice';
import { formatPrice } from '@/lib/utils';
import { t } from '@/lib/i18n';
import { OrderStatus } from './OrderStatus';

export function OrderSummary({ tableId }: { tableId: string }) {
  const { cart, placing, activeOrder } = useAppSelector((state) => state.order);
  const dispatch = useAppDispatch();
  const total = cart.reduce((sum, line) => sum + (line.price ?? 0) * line.quantity, 0);

  return (
    <section className="mt-8 rounded-lg border border-stone-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">{t('orderSummary')}</h2>
        <OrderStatus />
      </div>
      {cart.length === 0 && <p className="mt-3 text-sm text-stone-500">Your cart is empty.</p>}
      {cart.map((line) => (
        <div key={line.menuId} className="mt-2 flex justify-between text-sm">
          <span>
            {line.name} × {line.quantity}
          </span>
          <span>
            {formatPrice((line.price ?? 0) * line.quantity)}
            <button className="ml-2 text-red-600" onClick={() => dispatch(removeFromCart(line.menuId))}>
              ✕
            </button>
          </span>
        </div>
      ))}
      <div className="mt-4 flex items-center justify-between border-t pt-3">
        <strong>{formatPrice(activeOrder ? Number(activeOrder.total) : total)}</strong>
        <button
          className="rounded bg-stone-900 px-4 py-2 text-white disabled:opacity-50"
          disabled={!cart.length || placing}
          onClick={() => void dispatch(placeOrder({ tableId }))}
        >
          {t('placeOrder')}
        </button>
      </div>
    </section>
  );
}
```

#### `apps/web/src/app/games/[sessionId]/page.tsx`
**Contains:** game route; game type comes from the query string.

```tsx
import { GameHost } from '@/components/games/GameHost';
import type { GameType } from '@/types';

const VALID: GameType[] = ['tic-tac-toe', 'memory', 'trivia', 'word-scramble'];

export default function GamePage({
  params,
  searchParams,
}: {
  params: { sessionId: string };
  searchParams: { game?: string };
}) {
  const gameType = VALID.includes(searchParams.game as GameType) ? (searchParams.game as GameType) : 'tic-tac-toe';
  return <GameHost sessionId={params.sessionId} initialGameType={gameType} />;
}
```

#### `apps/web/src/components/games/GameHost.tsx`
**Contains:** score listener, move emitter, finish submission and game switch.

```tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getSocket } from '@/lib/socket';
import { post } from '@/lib/api';
import type { GameMoveAction, GameType } from '@/types';
import { TicTacToe } from './TicTacToe';
import { MemoryMatch } from './MemoryMatch';
import { TriviaQuiz } from './TriviaQuiz';
import { WordScramble } from './WordScramble';

interface Props {
  sessionId: string;
  initialGameType: GameType;
}

type FinishMeta = { won?: boolean; wrongAnswers?: number };

export function GameHost({ sessionId, initialGameType }: Props) {
  const [score, setScore] = useState(0);
  const router = useRouter();

  useEffect(() => {
    const socket = getSocket();
    const onScore = (payload: { sessionId: string; score: number }) => {
      if (payload.sessionId === sessionId) setScore(payload.score);
    };
    socket.on('game:score:update', onScore);
    return () => {
      socket.off('game:score:update', onScore);
    };
  }, [sessionId]);

  const onMove = (action: GameMoveAction) => {
    getSocket().emit('game:move', { sessionId, action });
  };

  const onFinish = async (finalScore: number, meta?: FinishMeta) => {
    await post('/games/submit', { sessionId, gameType: initialGameType, score: finalScore, ...meta });
    router.push('/rewards');
  };

  const shared = { score, onMove, onFinish };

  return (
    <main className="mx-auto max-w-xl p-6">
      <p className="mb-4 text-sm text-stone-600">Score: {score}</p>
      {initialGameType === 'tic-tac-toe' && <TicTacToe {...shared} />}
      {initialGameType === 'memory' && <MemoryMatch {...shared} />}
      {initialGameType === 'trivia' && <TriviaQuiz {...shared} />}
      {initialGameType === 'word-scramble' && <WordScramble {...shared} />}
    </main>
  );
}
```

#### `apps/web/src/app/games/start/page.tsx`
**Contains:** game selection route reached from the table page.

```tsx
import { GameLauncher } from '@/components/games/GameLauncher';

export default function StartGamePage({ searchParams }: { searchParams: { table?: string } }) {
  return (
    <main className="mx-auto max-w-xl p-6">
      {searchParams.table ? (
        <GameLauncher tableId={searchParams.table} />
      ) : (
        <p>Scan a table QR code first.</p>
      )}
    </main>
  );
}
```

#### `apps/web/src/components/games/GameLauncher.tsx`
**Contains:** POST `/games/start`, store the session and navigate to the game.

```tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { post } from '@/lib/api';
import { useAppDispatch } from '@/store/hooks';
import { setSession } from '@/store/slices/gameSlice';
import { t } from '@/lib/i18n';
import type { GameType } from '@/types';

const TYPES: GameType[] = ['tic-tac-toe', 'memory', 'trivia', 'word-scramble'];

export function GameLauncher({ tableId }: { tableId: string }) {
  const [gameType, setGameType] = useState<GameType>('tic-tac-toe');
  const [busy, setBusy] = useState(false);
  const dispatch = useAppDispatch();
  const router = useRouter();

  const start = async () => {
    setBusy(true);
    const result = await post<{ sessionId: string }>('/games/start', { gameType, tableId });
    dispatch(setSession({ sessionId: result.sessionId, gameType }));
    router.push(`/games/${result.sessionId}?game=${gameType}`);
  };

  return (
    <section>
      <h1 className="mb-4 text-2xl font-bold">{t('playGame')}</h1>
      <select
        className="w-full rounded border p-2"
        value={gameType}
        onChange={(event) => setGameType(event.target.value as GameType)}
      >
        {TYPES.map((type) => (
          <option key={type} value={type}>
            {t(type)}
          </option>
        ))}
      </select>
      <button className="mt-4 rounded bg-stone-900 px-4 py-2 text-white" disabled={busy} onClick={() => void start()}>
        Start
      </button>
    </section>
  );
}
```

#### `apps/web/src/components/games/TicTacToe.tsx`
**Contains:** two-player board with win detection.

```tsx
'use client';

import { useState } from 'react';
import type { GameMoveAction } from '@/types';
import { t } from '@/lib/i18n';

interface Props {
  score: number;
  onMove: (action: GameMoveAction) => void;
  onFinish: (score: number, meta?: { won?: boolean }) => void;
}

const LINES: [number, number, number][] = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

export function TicTacToe({ score, onMove, onFinish }: Props) {
  const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<'X' | 'O'>('X');
  const [done, setDone] = useState(false);

  const play = (index: number) => {
    if (done || board[index]) return;
    const next = [...board];
    next[index] = turn;
    setBoard(next);
    onMove({ cell: index, mark: turn });
    const won = LINES.some(([a, b, c]) => next[a] && next[a] === next[b] && next[a] === next[c]);
    if (won || next.every(Boolean)) {
      setDone(true);
      onFinish(score, { won: won && turn === 'X' });
      return;
    }
    setTurn(turn === 'X' ? 'O' : 'X');
  };

  return (
    <section>
      <h1 className="mb-4 text-2xl font-bold">{t('ticTacToe')}</h1>
      <div className="grid w-64 grid-cols-3 gap-1">
        {board.map((cell, index) => (
          <button
            key={index}
            className="aspect-square rounded border bg-white text-3xl"
            onClick={() => play(index)}
          >
            {cell ?? ''}
          </button>
        ))}
      </div>
    </section>
  );
}
```

#### `apps/web/src/components/games/MemoryMatch.tsx`
**Contains:** six-pair flipping game with server move events.

```tsx
'use client';

import { useState } from 'react';
import type { GameMoveAction } from '@/types';
import { t } from '@/lib/i18n';

interface Props {
  score: number;
  onMove: (action: GameMoveAction) => void;
  onFinish: (score: number, meta?: { won?: boolean; wrongAnswers?: number }) => void;
}

const PAIRS = ['🍎', '🍕', '🍔', '🍟', '🍣', '🍰'];
const CARDS = [...PAIRS, ...PAIRS].sort(() => Math.random() - 0.5);

export function MemoryMatch({ score, onMove, onFinish }: Props) {
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [wrong, setWrong] = useState(0);

  const flip = (index: number) => {
    if (flipped.includes(index) || matched.includes(CARDS[index]) || flipped.length === 2) return;
    const next = [...flipped, index];
    setFlipped(next);
    if (next.length === 2) {
      if (CARDS[next[0]] === CARDS[next[1]]) {
        const newMatched = [...matched, CARDS[index]];
        setMatched(newMatched);
        onMove({ points: 2, matched: true });
        setFlipped([]);
        if (newMatched.length === PAIRS.length) onFinish(score + PAIRS.length * 2, { won: true, wrongAnswers: wrong });
      } else {
        setWrong(wrong + 1);
        onMove({ wrong: true });
        setTimeout(() => setFlipped([]), 500);
      }
    }
  };

  return (
    <section>
      <h1 className="mb-4 text-2xl font-bold">{t('memory')}</h1>
      <div className="grid grid-cols-4 gap-2">
        {CARDS.map((card, index) => (
          <button
            key={index}
            className="aspect-square rounded bg-stone-800 text-2xl text-white"
            onClick={() => flip(index)}
          >
            {flipped.includes(index) || matched.includes(card) ? card : '?'}
          </button>
        ))}
      </div>
    </section>
  );
}
```

#### `apps/web/src/components/games/TriviaQuiz.tsx`
**Contains:** five multiple-choice questions with score deltas.

```tsx
'use client';

import { useState } from 'react';
import type { GameMoveAction } from '@/types';
import { t } from '@/lib/i18n';

interface Props {
  score: number;
  onMove: (action: GameMoveAction) => void;
  onFinish: (score: number, meta?: { won?: boolean; wrongAnswers?: number }) => void;
}

const QUESTIONS = [
  { q: 'Which dish is the spiciest?', options: ['Hot Wings', 'Garden Salad', 'Choco Cake'], answer: 0 },
  { q: 'What contains dairy?', options: ['Classic Burger', 'Choco Cake', 'Both'], answer: 2 },
  { q: 'Which item is marked as a deal?', options: ['Hot Wings', 'Garden Salad', 'Burger'], answer: 0 },
  { q: 'What spice level is the salad?', options: ['0', '3', '5'], answer: 0 },
  { q: 'How many tables are seeded?', options: ['8', '12', '20'], answer: 1 },
];

export function TriviaQuiz({ score, onMove, onFinish }: Props) {
  const [index, setIndex] = useState(0);
  const [localScore, setLocalScore] = useState(score);
  const [wrong, setWrong] = useState(0);

  const answer = (choice: number) => {
    const correct = choice === QUESTIONS[index].answer;
    const next = localScore + (correct ? 10 : -1);
    const nextWrong = wrong + (correct ? 0 : 1);
    setLocalScore(next);
    setWrong(nextWrong);
    onMove({ points: correct ? 10 : -1, wrong: !correct });
    if (index + 1 === QUESTIONS.length) {
      onFinish(next, { won: nextWrong <= 1, wrongAnswers: nextWrong });
    } else {
      setIndex(index + 1);
    }
  };

  return (
    <section>
      <h1 className="mb-4 text-2xl font-bold">{t('trivia')}</h1>
      <p className="mb-4">{QUESTIONS[index].q}</p>
      <div className="space-y-2">
        {QUESTIONS[index].options.map((option, choice) => (
          <button key={option} className="block w-full rounded border p-2 text-left" onClick={() => answer(choice)}>
            {option}
          </button>
        ))}
      </div>
    </section>
  );
}
```

#### `apps/web/src/components/games/WordScramble.tsx`
**Contains:** three-menu-word scramble with first-try bonus.

```tsx
'use client';

import { useState } from 'react';
import type { GameMoveAction } from '@/types';
import { t } from '@/lib/i18n';

interface Props {
  score: number;
  onMove: (action: GameMoveAction) => void;
  onFinish: (score: number, meta?: { won?: boolean; wrongAnswers?: number }) => void;
}

const WORDS = ['BURGER', 'SALAD', 'PIZZA'];

export function WordScramble({ score, onMove, onFinish }: Props) {
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState('');
  const [localScore, setLocalScore] = useState(score);
  const [wrong, setWrong] = useState(0);
  const [tries, setTries] = useState(0);

  const submit = () => {
    if (input.trim().toUpperCase() !== WORDS[index]) {
      setWrong(wrong + 1);
      setTries(tries + 1);
      onMove({ wrong: true });
      setInput('');
      return;
    }
    const points = tries === 0 ? 20 : 15;
    const next = localScore + points;
    setLocalScore(next);
    onMove({ points, won: index === WORDS.length - 1 });
    if (index + 1 === WORDS.length) {
      onFinish(next, { won: true, wrongAnswers: wrong });
    } else {
      setIndex(index + 1);
      setInput('');
      setTries(0);
    }
  };

  return (
    <section>
      <h1 className="mb-4 text-2xl font-bold">{t('wordScramble')}</h1>
      <p className="mb-2 text-lg tracking-widest">{WORDS[index].split('').reverse().join('')}</p>
      <div className="flex gap-2">
        <input className="w-full rounded border p-2" value={input} onChange={(e) => setInput(e.target.value)} />
        <button className="rounded bg-stone-900 px-4 text-white" onClick={submit}>
          Check
        </button>
      </div>
    </section>
  );
}
```

#### `apps/web/src/app/rewards/page.tsx`
**Contains:** rewards page.

```tsx
import { RewardsPanel } from '@/components/rewards/RewardsPanel';

export default function RewardsPage() {
  return (
    <main className="mx-auto max-w-xl p-6">
      <RewardsPanel />
    </main>
  );
}
```

#### `apps/web/src/components/rewards/RewardsPanel.tsx`
**Contains:** points balance, reward history and live reward updates.

```tsx
'use client';

import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { applyRewardUpdate, fetchRewards } from '@/store/slices/rewardSlice';
import { getSocket } from '@/lib/socket';

export function RewardsPanel() {
  const { points, rewards, loading } = useAppSelector((state) => state.reward);
  const user = useAppSelector((state) => state.auth.user);
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!user) return;
    void dispatch(fetchRewards(user.id));
    const socket = getSocket();
    const onUpdate = (payload: { totalPoints: number }) => dispatch(applyRewardUpdate(payload));
    socket.on('reward:updated', onUpdate);
    return () => {
      socket.off('reward:updated', onUpdate);
    };
  }, [user, dispatch]);

  if (!user) return <p>Please sign in to see rewards.</p>;
  if (loading) return <p>Loading…</p>;

  return (
    <section>
      <h1 className="text-2xl font-bold">Rewards</h1>
      <p className="mt-2 text-4xl font-mono">{points} pts</p>
      <ul className="mt-6 space-y-2">
        {rewards.map((reward) => (
          <li key={reward.id} className="rounded border p-3 text-sm">
            <span className="font-semibold">+{reward.points}</span> {reward.description ?? reward.type}
          </li>
        ))}
      </ul>
    </section>
  );
}
```

#### `apps/web/src/app/staff/orders/page.tsx`
**Contains:** staff order dashboard route.

```tsx
import { StaffOrders } from '@/components/staff/StaffOrders';

export default function StaffOrdersPage() {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <StaffOrders />
    </main>
  );
}
```

#### `apps/web/src/components/staff/StaffOrders.tsx`
**Contains:** all open orders and status patching.

```tsx
'use client';

import { useEffect, useState } from 'react';
import { get, patch } from '@/lib/api';
import { t } from '@/lib/i18n';
import type { Order, OrderStatus } from '@/types';

const STATUSES: OrderStatus[] = ['CONFIRMED', 'PREPARING', 'READY', 'SERVED', 'CANCELLED'];

export function StaffOrders() {
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    void get<Order[]>('/api/orders').then(setOrders);
  }, []);

  const change = async (id: string, status: OrderStatus) => {
    await patch(`/api/orders/${id}/status`, { status });
    setOrders((current) => current.map((order) => (order.id === id ? { ...order, status } : order)));
  };

  return (
    <section>
      <h1 className="mb-4 text-2xl font-bold">{t('staffOrders')}</h1>
      {orders.map((order) => (
        <div key={order.id} className="mb-2 rounded border p-3">
          <span className="text-sm text-stone-600">Table {order.tableId} · {order.status}</span>
          <select
            className="ml-3 rounded border p-1"
            value={order.status}
            onChange={(event) => void change(order.id, event.target.value as OrderStatus)}
          >
            {STATUSES.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        </div>
      ))}
    </section>
  );
}
```

#### `apps/web/src/app/chef/page.tsx`
**Contains:** chef dashboard route.

```tsx
import { ChefBoard } from '@/components/staff/ChefBoard';

export default function ChefPage() {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <ChefBoard />
    </main>
  );
}
```

#### `apps/web/src/components/staff/ChefBoard.tsx`
**Contains:** kitchen tickets with completion action.

```tsx
'use client';

import { useEffect, useState } from 'react';
import { get, post } from '@/lib/api';
import { getSocket } from '@/lib/socket';
import { t } from '@/lib/i18n';
import type { Order } from '@/types';

export function ChefBoard() {
  const [orders, setOrders] = useState<Order[]>([]);

  const load = () => void get<Order[]>('/chef/tickets').then(setOrders);

  useEffect(() => {
    load();
    const socket = getSocket();
    socket.on('kitchen:ticket:new', load);
    return () => {
      socket.off('kitchen:ticket:new', load);
    };
  }, []);

  const complete = async (id: string) => {
    await post(`/chef/orders/${id}/complete`, {});
    load();
  };

  return (
    <section>
      <h1 className="mb-4 text-2xl font-bold">{t('chefBoard')}</h1>
      {orders.map((order) => (
        <div key={order.id} className="mb-3 rounded border p-3">
          <p className="font-mono text-sm">{order.id}</p>
          <ul className="mt-1 text-sm text-stone-600">
            {order.items.map((item) => (
              <li key={item.id}>{item.quantity} × item {item.menuId}</li>
            ))}
          </ul>
          <button className="mt-2 rounded bg-emerald-700 px-3 py-1 text-sm text-white" onClick={() => void complete(order.id)}>
            Mark ready
          </button>
        </div>
      ))}
    </section>
  );
}
```

#### `apps/web/src/app/waiter/page.tsx`
**Contains:** waiter dashboard route.

```tsx
import { WaiterBoard } from '@/components/staff/WaiterBoard';

export default function WaiterPage() {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <WaiterBoard />
    </main>
  );
}
```

#### `apps/web/src/components/staff/WaiterBoard.tsx`
**Contains:** assign and deliver actions for waiters.

```tsx
'use client';

import { useEffect, useState } from 'react';
import { get, post } from '@/lib/api';
import { getSocket } from '@/lib/socket';
import { t } from '@/lib/i18n';
import type { Order } from '@/types';

export function WaiterBoard() {
  const [orders, setOrders] = useState<Order[]>([]);

  const load = () => void get<Order[]>('/waiter/orders').then(setOrders);

  useEffect(() => {
    load();
    const socket = getSocket();
    socket.on('call:waiter', load);
    return () => {
      socket.off('call:waiter', load);
    };
  }, []);

  const act = async (id: string, action: 'assign' | 'deliver') => {
    await post(`/waiter/orders/${id}/${action}`, {});
    load();
  };

  return (
    <section>
      <h1 className="mb-4 text-2xl font-bold">{t('waiterBoard')}</h1>
      {orders.map((order) => (
        <div key={order.id} className="mb-2 flex items-center justify-between rounded border p-3">
          <span className="text-sm">Table {order.tableId} · {order.status}</span>
          <span className="flex gap-2">
            <button className="rounded border px-2 py-1 text-sm" onClick={() => void act(order.id, 'assign')}>
              Assign
            </button>
            <button className="rounded bg-stone-900 px-2 py-1 text-sm text-white" onClick={() => void act(order.id, 'deliver')}>
              Deliver
            </button>
          </span>
        </div>
      ))}
    </section>
  );
}
```

### 2.6 Web test

#### `apps/web/tests/GameHost.test.tsx`
**Contains:** one runnable check that the game host renders and emits moves.

```tsx
import { render, screen } from '@testing-library/react';
import { GameHost } from '../src/components/games/GameHost';

const on = jest.fn();
const off = jest.fn();
const emit = jest.fn();

jest.mock('../src/lib/socket', () => ({
  getSocket: () => ({ on, off, emit }),
}));

jest.mock('../src/lib/api', () => ({ post: jest.fn().mockResolvedValue({ queued: true }) }));
jest.mock('next/navigation', () => ({ useRouter: () => ({ push: jest.fn() }) }));

test('renders the selected game and emits a move on click', () => {
  render(<GameHost sessionId="s1" initialGameType="tic-tac-toe" />);
  expect(screen.getByText('Tic-Tac-Toe')).toBeTruthy();
  screen.getAllByRole('button')[0].click();
  expect(emit).toHaveBeenCalledWith('game:move', expect.objectContaining({ sessionId: 's1' }));
});
```

## 3. Setup order

1. `npm install`
2. Copy `.env.example` to `.env` and fill the two JWT secrets.
3. `npm run prisma:migrate && npm run prisma:seed`
4. `npm run dev` (API on 3001, web on 3000) or `docker compose up --build`.
5. `npm test` for the reward-formula, game-move and GameHost checks.

