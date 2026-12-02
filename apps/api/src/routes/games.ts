import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../lib/async-handler';
import { badRequest, forbidden, notFound } from '../lib/errors';
import { prisma } from '../lib/prisma';
import { serializeReward } from '../lib/serialize';
import { resolveTable } from '../lib/tables';
import { requireAuth } from '../middleware/auth';
import { emitRealtime } from '../realtime';

const router = Router();

const GAME_TYPES = {
  'tic-tac-toe': 'TIC_TAC_TOE',
  memory: 'MEMORY',
  trivia: 'TRIVIA',
  'word-scramble': 'WORD_SCRAMBLE'
} as const;

const startInput = z.object({
  gameType: z.enum(['tic-tac-toe', 'memory', 'trivia', 'word-scramble']),
  tableId: z.union([z.string(), z.number()]).transform(String)
});

const submitInput = z.object({
  sessionId: z.string().min(1),
  score: z.coerce.number().int().min(0).default(0),
  wrongAnswers: z.coerce.number().int().min(0).default(0)
});

async function totalPoints(userId: string): Promise<number> {
  const result = await prisma.reward.aggregate({ where: { userId }, _sum: { points: true } });
  return result._sum.points ?? 0;
}

router.post(
  '/start',
  requireAuth,
  asyncHandler(async (req, res) => {
    const input = startInput.safeParse(req.body);
    if (!input.success) throw badRequest('Invalid game', input.error.flatten());

    const table = await resolveTable(input.data.tableId);
    const session = await prisma.gameSession.create({
      data: {
        tableId: table.id,
        userId: req.user!.id,
        type: GAME_TYPES[input.data.gameType],
        state: {}
      }
    });

    res.status(201).json({ sessionId: session.id, gameType: input.data.gameType, tableId: String(table.number) });
  })
);

router.post(
  '/submit',
  requireAuth,
  asyncHandler(async (req, res) => {
    const input = submitInput.safeParse(req.body);
    if (!input.success) throw badRequest('Invalid game result', input.error.flatten());

    const session = await prisma.gameSession.findUnique({ where: { id: input.data.sessionId } });
    if (!session) throw notFound('Game session not found');
    if (session.userId !== req.user!.id) throw forbidden('That game belongs to another guest');

    await prisma.gameSession.update({
      where: { id: session.id },
      data: {
        status: 'COMPLETED',
        score: input.data.score,
        wrongAnswers: input.data.wrongAnswers,
        completedAt: new Date()
      }
    });

    emitRealtime('game:score:update', { sessionId: session.id, score: input.data.score });

    const reward = await prisma.reward.upsert({
      where: { userId_sessionId: { userId: session.userId, sessionId: session.id } },
      update: { points: input.data.score, reason: 'Game reward' },
      create: {
        userId: session.userId,
        sessionId: session.id,
        points: input.data.score,
        reason: 'Game reward'
      }
    });

    const payload = {
      newPoints: reward.points,
      totalPoints: await totalPoints(session.userId),
      newReward: serializeReward(reward)
    };
    emitRealtime('reward:updated', { userId: session.userId, ...payload });
    res.json(payload);
  })
);

router.get(
  '/:sessionId',
  requireAuth,
  asyncHandler(async (req, res) => {
    const session = await prisma.gameSession.findUnique({ where: { id: req.params.sessionId } });
    if (!session) throw notFound('Game session not found');
    if (session.userId !== req.user!.id && !['WAITER', 'CHEF'].includes(req.user!.role)) {
      throw forbidden('That game belongs to another guest');
    }
    res.json(session);
  })
);

export default router;
