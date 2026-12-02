import express from 'express';
import cookieParser from 'cookie-parser';
import { env } from './config/env';
import authRouter from './routes/auth';
import menuRouter from './routes/menu';
import ordersRouter from './routes/orders';
import staffRouter from './routes/staff';
import callWaiterRouter from './routes/call-waiter';
import gamesRouter from './routes/games';
import rewardsRouter from './routes/rewards';
import healthRouter from './routes/health';
import { errorHandler } from './middleware/error';
import { notFoundHandler } from './middleware/not-found';

export const app = express();

app.disable('x-powered-by');
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', env.CORS_ORIGIN);
  res.header('Access-Control-Allow-Credentials', 'true');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') {
    res.sendStatus(204);
    return;
  }
  next();
});
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

app.use('/api/auth', authRouter);
app.use('/menu', menuRouter);
app.use('/api/orders', ordersRouter);
app.use('/', staffRouter);
app.use('/call-waiter', callWaiterRouter);
app.use('/games', gamesRouter);
app.use('/rewards', rewardsRouter);
app.use('/health', healthRouter);
app.use('/api/v1/health', healthRouter);

app.use(notFoundHandler);
app.use(errorHandler);
