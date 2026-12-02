import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../lib/async-handler';
import { badRequest } from '../lib/errors';
import { prisma } from '../lib/prisma';
import { resolveTable } from '../lib/tables';
import { optionalAuth } from '../middleware/auth';
import { emitRealtime } from '../realtime';

const router = Router();

const input = z.object({
  tableId: z.union([z.string(), z.number()]).transform(String),
  message: z.string().trim().max(300).optional(),
  note: z.string().trim().max(300).optional()
});

router.post(
  '/',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const parsed = input.safeParse(req.body);
    if (!parsed.success) throw badRequest('Invalid waiter call', parsed.error.flatten());

    const table = await resolveTable(parsed.data.tableId);
    const message = parsed.data.message ?? parsed.data.note ?? 'A guest needs assistance';
    const call = await prisma.callWaiter.create({
      data: { tableId: table.id, userId: req.user?.id ?? null, note: message }
    });

    emitRealtime('call:waiter', { tableId: String(table.number), message });
    res.status(201).json({ id: call.id, tableId: String(table.number), message, status: call.status });
  })
);

export default router;
