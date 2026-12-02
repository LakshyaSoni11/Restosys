import type { NextFunction, Request, RequestHandler, Response } from 'express';
import type { Role } from '@prisma/client';
import { forbidden, unauthorized } from '../lib/errors';
import { verifyAccessToken } from '../lib/jwt';
import { prisma } from '../lib/prisma';

function tokenFromRequest(req: Request): string | undefined {
  const header = req.header('authorization');
  if (header?.startsWith('Bearer ')) return header.slice(7).trim();
  return (req.cookies as Record<string, string | undefined> | undefined)?.access_token;
}

async function attachUser(req: Request, required: boolean): Promise<void> {
  const token = tokenFromRequest(req);
  if (!token) {
    if (required) throw unauthorized();
    return;
  }

  try {
    const payload = verifyAccessToken(token);
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, name: true, role: true, tableId: true }
    });
    if (!user) throw unauthorized('User no longer exists');
    req.user = user;
  } catch (error) {
    if (required) throw error;
  }
}

export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  void attachUser(req, false).then(() => next()).catch(next);
}

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  void attachUser(req, true).then(() => next()).catch(next);
}

export function requireRoles(...roles: Role[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.user) return next(unauthorized());
    if (!roles.includes(req.user.role)) return next(forbidden());
    next();
  };
}
