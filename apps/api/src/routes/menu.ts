import { Router } from 'express';
import { asyncHandler } from '../lib/async-handler';
import { prisma } from '../lib/prisma';
import { serializeMenu } from '../lib/serialize';
import { resolveTable } from '../lib/tables';

const router = Router();

router.get(
  '/:tableId',
  asyncHandler(async (req, res) => {
    await resolveTable(req.params.tableId);
    const items = await prisma.menu.findMany({
      where: { available: true },
      orderBy: [{ category: 'asc' }, { name: 'asc' }]
    });
    res.json(items.map(serializeMenu));
  })
);

export default router;
