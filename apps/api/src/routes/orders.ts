import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../lib/async-handler';
import { badRequest, notFound } from '../lib/errors';
import { prisma } from '../lib/prisma';
import { serializeOrder } from '../lib/serialize';
import { resolveTable } from '../lib/tables';
import { optionalAuth, requireAuth, requireRoles } from '../middleware/auth';
import { emitRealtime } from '../realtime';

const router = Router();
const include = { items: true, table: true } as const;

const orderInput = z.object({
  tableId: z.union([z.string(), z.number()]).transform(String),
  note: z.string().trim().max(500).optional(),
  items: z
    .array(
      z.object({
        menuId: z.string().min(1),
        quantity: z.coerce.number().int().min(1).max(99),
        specialInstructions: z.string().trim().max(300).optional().nullable()
      })
    )
    .min(1)
});

const statusInput = z.object({
  status: z.enum(['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'SERVED', 'CANCELLED'])
});

router.post(
  '/',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const input = orderInput.safeParse(req.body);
    if (!input.success) throw badRequest('Invalid order', input.error.flatten());

    const table = await resolveTable(input.data.tableId);
    const menu = await prisma.menu.findMany({
      where: { id: { in: input.data.items.map((item) => item.menuId) }, available: true }
    });
    const byId = new Map(menu.map((item) => [item.id, item]));

    let total = 0;
    for (const line of input.data.items) {
      const item = byId.get(line.menuId);
      if (!item) throw badRequest(`Menu item ${line.menuId} is unavailable`);
      total += Number(item.price) * line.quantity;
    }

    const order = await prisma.order.create({
      data: {
        tableId: table.id,
        userId: req.user?.id ?? null,
        note: input.data.note || null,
        total,
        items: {
          create: input.data.items.map((line) => {
            const item = byId.get(line.menuId)!;
            return {
              menuId: item.id,
              nameSnapshot: item.name,
              unitPrice: item.price,
              quantity: line.quantity,
              lineTotal: Number(item.price) * line.quantity,
              specialInstructions: line.specialInstructions || null
            };
          })
        },
        events: { create: { toStatus: 'PENDING', actorId: req.user?.id ?? null } }
      },
      include
    });

    const payload = serializeOrder(order);
    emitRealtime('order:new', payload);
    emitRealtime('kitchen:ticket:new', payload);
    res.status(201).json(payload);
  })
);

router.get(
  '/',
  requireAuth,
  requireRoles('WAITER', 'CHEF'),
  asyncHandler(async (_req, res) => {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
      include
    });
    res.json(orders.map(serializeOrder));
  })
);

router.get(
  '/table/:tableId',
  requireAuth,
  requireRoles('WAITER', 'CHEF'),
  asyncHandler(async (req, res) => {
    const table = await resolveTable(req.params.tableId);
    const orders = await prisma.order.findMany({
      where: { tableId: table.id },
      orderBy: { createdAt: 'desc' },
      include
    });
    res.json(orders.map(serializeOrder));
  })
);

router.patch(
  '/:id/status',
  requireAuth,
  requireRoles('WAITER', 'CHEF'),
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
            actorId: req.user?.id ?? null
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

export default router;
