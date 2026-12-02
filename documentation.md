# Restaurant System Documentation

## Overview
A full‑stack restaurant management system where customers scan a QR code at their table, view a menu with spice levels and allergy info, place orders, call waiters, and earn rewards while waiting. Staff and chefs manage order flow through dashboards. The system also provides table‑based Wi‑Fi games with rewards.

## Technology Stack
- **Runtime**: Node.js (v20+)
- **Language**: TypeScript
- **Backend**: NestJS / Express.js
- **Frontend**: Next.js 14 (App Router) + Tailwind CSS
- **State**: Redux Toolkit + React Redux
- **Database**: PostgreSQL via Prisma ORM
- **Cache/Queue**: Redis + BullMQ
- **Real‑time**: Socket.IO
- **Auth**: JWT (HttpOnly cookies)
- **Deploy**: Docker + Vercel / Railway

## Core Architecture
- Customer mobile (Next.js) ↔ API Gateway (NestJS) ↔ Redis (queues, cache) ↔ PostgreSQL
- BullMQ queues: `order-placement`, `kitchen-ticket`, `reward-calculation`
- Socket.IO rooms per table/order for live status
- Three roles: customer, waiter, chef + staff dashboard

## Key Data Entities
- **User** – id, name, email, password, role, createdAt
- **Table** – id, number, capacity, qrCodeUrl, status
- **Menu** – id, name, description, price, spiceLevel (0‑5), allergyInfo, isDeal
- **Order** – id, tableId, status (pending/confirmed/preparing/ready/served), total, timestamps
- **OrderItem** – id, orderId, menuId, quantity, specialInstructions
- **Reward** – id, userId, points, type, redeemed
- **GameSession** – id, tableId, gameType, score, timestamps
- **Notification** – id, recipient, type, read, createdAt

## Main API Endpoints
| Feature | Method | Path | Auth |
|---|---|---|---|
| Auth | POST | /api/auth/login | public |
| Auth | POST | /api/auth/register | public |
| Menu | GET | /menu/:tableId | public |
| QR | GET | /qr/:tableId | public |
| Orders | POST | /api/orders | customer |
| Orders | GET | /api/orders/table/:tableId | staff |
| Orders | PATCH | /api/orders/:id/status | staff/chef |
| Call Waiter | POST | /call-waiter | customer |
| Waiter | GET | /waiter/orders | waiter |
| Waiter | POST | /waiter/orders/:id/assign | waiter |
| Waiter | POST | /waiter/orders/:id/deliver | waiter |
| Chef | GET | /chef/tickets | chef |
| Chef | PATCH | /chef/orders/:id/status | chef |
| Chef | POST | /chef/orders/:id/complete | chef |
| Rewards | GET | /rewards/:userId | user |
| Games | POST | /games/start | user |
| Games | POST | /games/submit | user |

## Queues (BullMQ)
1. **order-placement** – validates order, persists to DB, emits Socket.IO events, pushes kitchen‑ticket job.
2. **kitchen-ticket** – creates ticket, pushes to chef’s Socket.IO room, updates order status to confirmed.
3. **reward-calculation** – periodic cron, computes points from games/orders, updates user rewards, emits reward:updated event.

## Caching (Redis)
- `menu:all` – 1 h
- `menu:table:{id}` – 5 min
- `session:{jwt}` – until logout
- `game:{sessionId}` – 2 h
- `notifications:{userId}` – 24 h
- `order:status:{orderId}` – until updated

## Real‑time (Socket.IO)
- Rooms: `table:{id}`, `kitchen`, `waiter:{id}`, `customer:{id}`
- Events: `order:new`, `order:status:updated`, `call:waiter`, `game:score:update`, `reward:updated`

## Authentication
- JWT access token (15 min) in HttpOnly cookie; refresh token stored in Redis + HttpOnly cookie.
- Role‑based guards protect routes; bcrypt/argon2 for password hashing.

## Deployment
- Docker Compose: api, redis, postgres services
- Frontend on Vercel, backend on Railway/Render
- Managed PostgreSQL (Supabase/Neon) and Redis (Upstash)
- CI/CD via GitHub Actions (lint → test → build Docker → deploy)

## Future Enhancements (optional)
- Loyalty tiers, integrated payment (Stripe), kitchen display unit, analytics dashboard, multilingual menu, voice call fallback (Twilio).

---
*End of documentation (Part 1). Part 2 continues with queue details, full API specs, and implementation notes.*For detailed game integration steps, see documentation_games.md.
