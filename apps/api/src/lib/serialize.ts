import { Prisma, type Menu, type Reward, type User } from '@prisma/client';

export type OrderPayload = Prisma.OrderGetPayload<{ include: { items: true; table: true } }>;

export function serializeMenu(menu: Menu) {
  return {
    id: menu.id,
    name: menu.name,
    description: menu.description,
    price: Number(menu.price),
    category: menu.category,
    spiceLevel: menu.spiceLevel,
    allergyInfo: menu.allergyInfo,
    isDeal: menu.isDeal,
    available: menu.available,
    imageUrl: menu.imageUrl
  };
}

export function serializeOrder(order: OrderPayload) {
  return {
    id: order.id,
    tableId: String(order.table.number),
    status: order.status,
    source: order.source,
    note: order.note,
    total: Number(order.total),
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    assignedWaiterId: order.assignedToId,
    items: order.items.map((item) => ({
      id: item.id,
      menuId: item.menuId,
      name: item.nameSnapshot,
      quantity: item.quantity,
      unitPrice: Number(item.unitPrice),
      lineTotal: Number(item.lineTotal),
      specialInstructions: item.specialInstructions
    }))
  };
}

export function serializeUser(
  user: Pick<User, 'id' | 'name' | 'email' | 'role'>,
  points: number
) {
  return { id: user.id, name: user.name, email: user.email, role: user.role, points };
}

export function serializeReward(reward: Reward) {
  return {
    id: reward.id,
    points: reward.points,
    type: 'GAME',
    description: reward.reason,
    redeemed: reward.status === 'REDEEMED',
    createdAt: reward.createdAt.toISOString()
  };
}
