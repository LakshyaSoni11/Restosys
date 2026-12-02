import http from 'node:http';
import { Server } from 'socket.io';
import { app } from './app';
import { env } from './config/env';
import { prisma } from './lib/prisma';
import { setRealtime } from './realtime';

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: env.CORS_ORIGIN, credentials: true }
});

setRealtime(io);

async function start(): Promise<void> {
  await prisma.$connect();
  server.listen(env.PORT, () => {
    console.log(`API listening on http://localhost:${env.PORT}`);
  });
}

async function shutdown(): Promise<void> {
  io.close();
  server.close();
  await prisma.$disconnect();
  process.exit(0);
}

process.on('SIGINT', () => void shutdown());
process.on('SIGTERM', () => void shutdown());

start().catch(async (error: unknown) => {
  console.error(error);
  await prisma.$disconnect();
  process.exit(1);
});
