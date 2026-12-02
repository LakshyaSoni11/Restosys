import { Router } from 'express';
import { asyncHandler } from '../lib/async-handler';
import { forbidden } from '../lib/errors';
import { prisma } from '../lib/prisma';
import { serializeReward } from '../lib/serialize';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.get(
  '/:userId',
  requireAuth,
  asyncHandler(async (req, res) => {
    const userId = req.params.userId;
    if (req.user!.id !== userId && !['WAITER', 'CHEF'].includes(req.user!.role)) {
      throw forbidden('You cannot view another guest rewards');
    }

    const rewards = await prisma.reward.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });
    const points = rewards.reduce((sum, reward) => sum + reward.points, 0);
    res.json({ points, rewards: rewards.map(serializeReward) });
  })
);

export default router;
