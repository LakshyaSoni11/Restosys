import type { ErrorRequestHandler } from 'express';
import { Prisma } from '@prisma/client';
import { isAppError } from '../lib/errors';

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  void _next;
  if (isAppError(error)) {
    res.status(error.status).json({
      error: { code: error.code, message: error.message, details: error.details ?? null }
    });
    return;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    const status = error.code === 'P2025' ? 404 : error.code === 'P2002' ? 409 : 400;
    const code =
      error.code === 'P2025' ? 'NOT_FOUND' : error.code === 'P2002' ? 'CONFLICT' : 'DATABASE_ERROR';
    res.status(status).json({ error: { code, message: error.message, details: error.meta ?? null } });
    return;
  }

  if (error instanceof SyntaxError && 'body' in error) {
    res
      .status(400)
      .json({ error: { code: 'INVALID_JSON', message: 'Malformed JSON body', details: null } });
    return;
  }

  console.error(error);
  res.status(500).json({
    error: { code: 'INTERNAL_ERROR', message: 'Internal server error', details: null }
  });
};
