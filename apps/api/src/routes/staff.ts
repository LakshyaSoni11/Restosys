import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../lib/async-handler';
import { badRequest, notFound } from '../lib/errors';
import { prisma } from '../lib/prisma';
import { serializeOrder } from '../lib/serialize';
import { requireAuth, requireRoles } from '../middleware/auth';
import { emitRealtime } from '../realtime';

const router = Router();
const include = { items: true, table: true } as const;
const statusInput = z.object({
  status: z.enum(['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'SERVED', 'CANCELLED'])
});

router.get(
  '/waiter/orders',
  requireAuth,
  requireRoles('WAITER', 'CHEF'),
  asyncHandler(async (_req, res) => {
    const orders = await prisma.order.findMany({
      where: { status: { notIn: ['SERVED', 'CANCELLED'] } },
      orderBy: { createdAt: 'asc' },
      include
    });
    res.json(orders.map(serializeOrder));
  })
);

router.post(
  '/waiter/orders/:id/assign',
  requireAuth,
  requireRoles('WAITER', 'CHEF'),
  asyncHandler(async (req, res) => {
    const current = await prisma.order.findUnique({ where: { id: req.params.id } });
    if (!current) throw notFound('Order not found');

    const order = await prisma.order.update({
      where: { id: current.id },
      data: { assignedToId: req.user!.id },
      include
    });
    const payload = serializeOrder(order);
    emitRealtime('order:status:updated', { orderId: order.id, status: order.status, tableId: payload.tableId });
    res.json(payload);
  })
);

router.post(
  '/waiter/orders/:id/deliver',
  requireAuth,
  requireRoles('WAITER', 'CHEF'),
  asyncHandler(async (req, res) => {
    const current = await prisma.order.findUnique({ where: { id: req.params.id } });
    if (!current) throw notFound('Order not found');

    const order = await prisma.order.update({
      where: { id: current.id },
      data: {
        status: 'SERVED',
        events: {
          create: { fromStatus: current.status, toStatus: 'SERVED', actorId: req.user!.id }
        }
      },
      include
    });
    const payload = serializeOrder(order);
    emitRealtime('order:status:updated', { orderId: order.id, status: order.status, tableId: payload.tableId });
    res.json(payload);
  })
);

router.get(
  '/chef/tickets',
  requireAuth,
  requireRoles('CHEF'),
  asyncHandler(async (_req, res) => {
    const orders = await prisma.order.findMany({
      where: { status: { in: ['PENDING', 'CONFIRMED', 'PREPARING', 'READY'] } },
      orderBy: { createdAt: 'asc' },
      include
    });
    res.json(orders.map(serializeOrder));
  })
);

router.patch(
  '/chef/orders/:id/status',
  requireAuth,
  requireRoles('CHEF'),
  asyncHandler(async (req, res) => {
    const input = statusInput.safeParse(req.body);
    if (!input.success) throw badRequest('Invalid order status', input.error.flatten());

    const current = await prisma.order.findUnique({ where: { id: req.params.id } });
    if (!current) throw notFound('Order not found');

    const order = await prisma.order.update({
      where: { id: current.id },
      data: {
        status: input.data.status,
        events: {
          create: {
            fromStatus: current.status,
            toStatus: input.data.status,
            actorId: req.user!.id
          }
        }
      },
      include
    });
    const payload = serializeOrder(order);
    emitRealtime('order:status:updated', { orderId: order.id, status: order.status, tableId: payload.tableId });
    res.json(payload);
  })
);

router.post(
  '/chef/orders/:id/complete',
  requireAuth,
  requireRoles('CHEF'),
  asyncHandler(async (req, res) => {
    const current = await prisma.order.findUnique({ where: { id: req.params.id } });
    if (!current) throw notFound('Order not found');

    const order = await prisma.order.update({
      where: { id: current.id },
      data: {
        status: 'READY',
        events: {
          create: { fromStatus: current.status, toStatus: 'READY', actorId: req.user!.id }
        }
      },
      include
    });
    const payload = serializeOrder(order);
    emitRealtime('order:status:updated', { orderId: order.id, status: order.status, tableId: payload.tableId });
    res.json(payload);
  })
);

export default router;
