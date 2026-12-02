import { prisma } from './prisma';
import { notFound } from './errors';

export async function resolveTable(value: string) {
  const key = value.trim();
  if (!key) throw notFound('Table not found');

  const table = /^\d+$/.test(key)
    ? await prisma.table.findUnique({ where: { number: Number(key) } })
    : await prisma.table.findUnique({ where: { id: key } });

  if (!table) throw notFound(`Table ${key} not found`);
  return table;
}
