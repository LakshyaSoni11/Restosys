import { Router, type Response } from 'express';
import argon2 from 'argon2';
import { z } from 'zod';
import { env } from '../config/env';
import { asyncHandler } from '../lib/async-handler';
import { badRequest, conflict, unauthorized } from '../lib/errors';
import { signAccessToken } from '../lib/jwt';
import { prisma } from '../lib/prisma';
import { serializeUser } from '../lib/serialize';
import { requireAuth } from '../middleware/auth';

const router = Router();

const credentials = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

const registration = credentials.extend({
  name: z.string().trim().min(2)
});

function setCookie(res: Response, token: string): void {
  res.cookie('access_token', token, {
    httpOnly: true,
    sameSite: env.COOKIE_SAMESITE,
    secure: env.COOKIE_SECURE,
    maxAge: 15 * 60 * 1000,
    path: '/'
  });
}

async function pointsFor(userId: string): Promise<number> {
  const result = await prisma.reward.aggregate({ where: { userId }, _sum: { points: true } });
  return result._sum.points ?? 0;
}

router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const input = registration.safeParse(req.body);
    if (!input.success) throw badRequest('Invalid registration details', input.error.flatten());

    const existing = await prisma.user.findUnique({ where: { email: input.data.email } });
    if (existing) throw conflict('An account already uses that email');

    const user = await prisma.user.create({
      data: {
        email: input.data.email,
        name: input.data.name,
        password: await argon2.hash(input.data.password)
      }
    });

    const token = signAccessToken({ sub: user.id, role: user.role });
    setCookie(res, token);
    res.status(201).json({ accessToken: token, user: serializeUser(user, 0) });
  })
);

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const input = credentials.safeParse(req.body);
    if (!input.success) throw badRequest('Invalid login details', input.error.flatten());

    const user = await prisma.user.findUnique({ where: { email: input.data.email } });
    if (!user || !(await argon2.verify(user.password, input.data.password))) {
      throw unauthorized('Email or password is incorrect');
    }

    const token = signAccessToken({ sub: user.id, role: user.role });
    setCookie(res, token);
    res.json({ accessToken: token, user: serializeUser(user, await pointsFor(user.id)) });
  })
);

router.post('/logout', (_req, res) => {
  res.clearCookie('access_token', { path: '/' });
  res.json({ ok: true });
});

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json(serializeUser(req.user!, await pointsFor(req.user!.id)));
  })
);

export default router;
