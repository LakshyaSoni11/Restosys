import { AppError, isAppError, notFound } from '../src/lib/errors';

describe('app errors', () => {
  it('recognises typed errors', () => {
    expect(isAppError(notFound('Order not found'))).toBe(true);
    expect(isAppError(new Error('plain'))).toBe(false);
  });

  it('keeps the status and code', () => {
    const error = new AppError(409, 'CONFLICT', 'Already exists');
    expect(error.status).toBe(409);
    expect(error.code).toBe('CONFLICT');
  });
});
