# Development thought process and structure guide

This document explains how I approached the restaurant ordering application: what I built, why I structured it that way, what I changed after your feedback, and how you should think before building an application like this yourself.

## Final state

- The frontend implementation in the root Next.js app remains in place.
- No backend implementation code remains in the repository.
- `BACKEND_IMPLEMENTATION.md` is now a complete Node.js + TypeScript + Express implementation guide with all endpoints under `/api/v1/...`.
- This document is about reasoning and structure, not code. The actual code blueprint lives in `BACKEND_IMPLEMENTATION.md`.

## The product I was designing for

The application has three main audiences:

1. **Customers** scan a QR code at a table, browse a mobile menu, place an order, track it, call a waiter, and play small games while waiting.
2. **Waiters** see calls and assigned orders, assign orders to themselves, and mark delivery.
3. **Chefs** see kitchen tickets and move orders through preparation states.

That immediately suggested three structural layers:

- A customer-facing mobile UI.
- Staff dashboards with denser information.
- A backend that owns orders, auth, queues, realtime events, rewards, and game sessions.

The important rule was that the browser/UI should never be trusted with order truth. The backend must own prices, order state transitions, points, and role checks.

## How I thought about the frontend

The existing frontend was already a Next.js App Router project, so I kept that stack. Replacing the framework would have created unnecessary learning noise.

### Design direction

I chose a warm, restaurant-like visual direction instead of a generic dashboard look:

- Dark charcoal panels for a premium but casual feel.
- Warm bone text for readability.
- Saffron and chili accents for appetite and action.
- Circular / soft card geometry to avoid a corporate SaaS appearance.
- `Fredoka` for headings and `Inter` for body text.
- Motion used for feedback, not decoration: press states, card entry, fly-to-cart, status changes.

The key idea was: a restaurant menu on a phone should feel quick, tactile, and legible with one hand.

### Component structure

I structured the frontend around flows rather than abstract folders:

- `src/components/layout/Shell.tsx` owns the mobile frame and bottom navigation.
- `src/components/menu/*` owns menu discovery, filtering, and item cards.
- `src/components/orders/*` owns cart and order tracking.
- `src/components/waiter/*` owns waiter-call UI.
- `src/components/staff/*` owns chef and waiter dashboards.
- `src/lib/motion.ts` centralizes motion tokens so pages do not invent their own animation language.

This is deliberate: when you are learning, flow-based folders are easier to navigate than deeply generic design-system folders.

### Frontend verification

After the frontend work, I ran:

- `npm run typecheck`
- `npm run lint`
- `npm run build`

The point was not just to “make it compile”. Each check catches a different class of mistake:

- Typecheck catches broken contracts between components.
- Lint catches sloppy or inconsistent code.
- Build catches App Router / bundling problems.

## How I thought about the backend

The original backend specification used NestJS, so the first backend documentation set was written around NestJS. Later I implemented those phases in parallel, verified them, and then removed all backend code when you said you wanted to learn and implement it yourself. After that, you changed the requirement to plain Node.js + TypeScript and `/api/v1` routes, so I rewrote the documentation around Express.

### Why the final documentation uses Express

You asked for Node.js + TypeScript, not NestJS. I chose Express as the smallest common Node web framework because:

- It makes the request lifecycle explicit.
- Middleware order is visible.
- Routes are plain functions, not decorator magic.
- It is easier to learn from.
- It still supports everything this app needs: routing, cookies, JSON bodies, auth middleware, error middleware, and Socket.IO.

I kept Prisma because it gives type-safe database access without making you hand-write all SQL and migrations. That is still “Node.js + TypeScript”, and it keeps the data model clear.

### Why all routes are under `/api/v1`

Versioning from day one prevents future pain. If the app later changes its response shape, you can add `/api/v2` without breaking old mobile clients.

So the final documented routes are all explicit:

- `/api/v1/auth/*`
- `/api/v1/users/*`
- `/api/v1/menu/*`
- `/api/v1/orders/*`
- `/api/v1/games/*`
- `/api/v1/rewards/*`
- `/api/v1/waiter/*`
- `/api/v1/chef/*`
- `/api/v1/health`

Swagger stays at `/docs` because it is documentation UI, not a versioned API resource.

## Why I split the backend into phases

I did not want the guide to be one giant wall of code with no order. The phases mirror real implementation risk:

1. **Phase 1 — setup**: make the project runnable. Package config, TypeScript config, Prisma schema, seed, Docker.
2. **Phase 2 — core runtime**: config, database client, Redis client, errors, validation, auth middleware, app/server bootstrap.
3. **Phase 3 — main domain**: auth, users, tables, QR, menu, orders.
4. **Phase 4 — async and staff flows**: queues, workers, realtime, waiter, chef, call-waiter, notifications, health.
5. **Phase 5 — games and rewards**: game engines, reward formula, reward worker.
6. **Phase 6 — tests and CI**: small runnable checks and deployment validation.

This order matters. You cannot meaningfully test order queues before order creation exists. You cannot reward game scores before game sessions exist. Each phase gives you something you can run or verify before moving on.

## How I structured the backend conceptually

The final Express structure follows one idea: **routes are thin, services own decisions, infrastructure lives in `lib`/`config`, and async work lives in `queues`.**

### Core folders

- `src/config` — environment validation.
- `src/lib` — Prisma, Redis, JWT, errors, validation, async wrapper.
- `src/middleware` — auth, roles, error handling, 404 handling.
- `src/routes` — HTTP route definitions only.
- `src/services` — business rules.
- `src/domain` — pure rules like order transitions and reward formula.
- `src/games` — game content and engines.
- `src/queues` — queue names, producers, workers.
- `src/realtime.ts` — Socket.IO setup and room emission.
- `src/context.ts` — builds all dependencies once and passes them to routes.

### Why `context.ts` exists

Without a context object, every route would import every service directly and testing becomes harder. The context is a small composition root:

- Create Prisma once.
- Create Redis once.
- Create realtime emitter once.
- Create services with their dependencies.
- Pass that object into routers.

This is not framework magic. It is just explicit wiring.

### Why routes stay thin

A route should do four things:

1. Validate input.
2. Check auth/roles.
3. Call one service method.
4. Return a response.

Business rules do not belong inside route handlers. That is how controllers become impossible to test and impossible to reuse.

### Why services own business rules

Examples:

- `OrdersService` validates menu items, computes totals, creates orders, and enforces status transitions.
- `RewardsService` prevents double-crediting and updates points.
- `GamesService` owns session state and final score submission.
- `AuthService` owns password hashing, token issuing, refresh rotation, and logout.

This makes each rule have one home.

### Why pure domain files exist

`order-state.ts` and `reward-formula.ts` are pure functions.

They have no database, no Redis, no HTTP. That makes them the easiest files to test and the clearest place to read the rules:

- Order flow: `PENDING -> CONFIRMED -> PREPARING -> READY -> SERVED`.
- Reward points: base + win + capped time + score bonus - wrong-answer penalty, clamped at zero.

Pure rules should not be hidden inside services.

## Why queues, Redis, and realtime exist

### Queues

Order placement, kitchen ticket creation, and reward calculation are asynchronous work.

If the HTTP request did everything synchronously:

- Orders would be slower.
- Retries would be harder.
- A failed reward write could break a game response.
- Kitchen workflow would be coupled to customer requests.

Queues give you retries, idempotency, and dead-letter handling.

### Redis

Redis is used for:

- Refresh sessions.
- Menu cache.
- Order status cache.
- Game state.
- Reward idempotency.
- Socket.IO adapter.
- BullMQ backing store.

One Redis cluster can support several concerns, but keys are namespaced so they do not collide.

### Realtime rooms

Broadcasting every event to every connected client would be wasteful and wrong. Rooms target the right audience:

- `table:{id}` for customers at a table.
- `kitchen` for chefs.
- `waiter:{id}` for a specific waiter.
- `customer:{id}` for a specific user.

The event names describe facts that happened, not commands: `order:new`, `order:status:updated`, `reward:updated`.

## How I used parallel agents, and why contracts came first

When I temporarily implemented the backend, I used multiple agents in parallel. That only works if files have clear ownership.

The approach was:

1. Define shared contracts first: event payloads, queue names, Redis keys, order state rules, auth user shape.
2. Give each agent a disjoint file list.
3. Tell agents not to edit shared files or each other's modules.
4. Integrate everything afterward.
5. Run typecheck, lint, tests, build, and Docker build.

This caught several real integration issues:

- Wrong import paths between agent-owned files.
- Queue job payload type mismatches.
- Duplicate identifiers.
- Prisma relation shape mistakes.
- Jest not discovering tests outside `src`.
- Docker copying a non-existent `node_modules` path.

The lesson: parallel work is fast only when contracts and ownership are explicit. Otherwise it creates a merge puzzle.

## What I would do differently

The main correction was scope. You said you wanted to learn the language and implement it yourself, so generating the full backend code was not what you ultimately needed. The durable artifact should be the documentation, not the generated implementation.

The right sequence for your goal is:

1. Agree on the stack.
2. Write the blueprint.
3. Leave the repo clean.
4. Let you implement each phase.
5. Use the verification checklist after each phase.

## How you should think before making an application like this

Use this checklist before writing code.

### 1. Define the real users

Write down who uses the system and what each user needs to accomplish.

For this app:

- Customer: order, track, call waiter, play, earn points.
- Waiter: see calls, assign orders, deliver orders.
- Chef: see tickets, update preparation state.

If you cannot explain a screen in one sentence, it is probably not ready to implement.

### 2. Map the main flow end to end

Trace one order:

1. Customer scans QR.
2. Customer sees menu.
3. Customer submits cart.
4. Backend validates prices.
5. Order is persisted.
6. Kitchen ticket job runs.
7. Chef updates status.
8. Customer receives realtime updates.
9. Waiter delivers.
10. Game/reward flows may happen while waiting.

Draw this before choosing folders.

### 3. Decide what the database must remember

Ask:

- What must survive a restart?
- What is temporary cache?
- What is derived and should not be stored?

Persist users, tables, menu, orders, rewards, game sessions, notifications. Cache menus, sessions, game state, order status. Do not store UI state in the database.

### 4. Decide the invariants early

Invariants are rules that must always be true:

- Order status only moves forward through the allowed flow.
- Only staff can change chef/waiter order state.
- A user cannot read another user's rewards.
- A reward job can only credit once.
- A game move belongs to the session owner.

Put these rules in the backend, in one place each.

### 5. Choose the simplest stack that teaches you

For learning, prefer explicit tools:

- Express over heavy frameworks.
- Zod validation at boundaries.
- Prisma for typed database access.
- Redis for cache/queues/session state.
- Small test files for important rules.

Avoid abstractions you do not yet understand.

### 6. Write the API contract before handlers

List every endpoint with method, path, auth, request body, and response shape.

This makes implementation mechanical later. It also exposes missing decisions early.

### 7. Separate sync work from async work

Ask what must finish before the HTTP response:

- Auth: yes.
- Menu read: yes.
- Order validation and persistence: yes.
- Kitchen notification: no, queue it.
- Reward calculation: no, queue it.
- Realtime emit: after commit, best effort.

### 8. Design failure handling from the start

Decide:

- What gets retried?
- What is idempotent?
- What goes to a dead-letter queue?
- What error shape does the client receive?
- What gets logged?

This is much easier than adding it later.

### 9. Build in vertical slices

Do not build every service before any screen works. Build one thin path first:

- Register/login.
- Get menu.
- Place order.
- See order status.

Once that path works, add staff, queues, games, and rewards.

### 10. Verify after every phase

For this project, the verification habit is:

- Typecheck.
- Lint.
- Unit tests for pure rules.
- Build.
- Docker build.
- Manual API smoke test with Postgres and Redis running.

A phase is not done because the files exist. It is done when you can verify it.

## The core mental model

When you sit down to implement a phase, ask these five questions:

1. What is the smallest useful outcome of this phase?
2. Which files own which decisions?
3. What data crosses boundaries, and what shape is it?
4. What can fail, and where do we handle it?
5. How will I know this phase works?

If you can answer those, the code structure usually becomes obvious.
