import { PrismaClient, MenuCategory, QrSessionStatus, Role, TableStatus } from '@prisma/client';
import argon2 from 'argon2';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const password = await argon2.hash('Password123!');

  const users = [
    { email: 'customer@example.com', name: 'Customer', role: Role.CUSTOMER },
    { email: 'waiter@example.com', name: 'Waiter', role: Role.WAITER },
    { email: 'chef@example.com', name: 'Chef', role: Role.CHEF }
  ];

  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: { name: user.name, role: user.role, password },
      create: { ...user, password }
    });
  }

  for (let number = 1; number <= 8; number += 1) {
    const table = await prisma.table.upsert({
      where: { number },
      update: { seats: 4, status: TableStatus.FREE },
      create: { number, seats: 4, status: TableStatus.FREE }
    });

    const token = `seed-qr-${number}-${table.id}`;
    await prisma.qrSession.upsert({
      where: { token },
      update: { status: QrSessionStatus.ACTIVE, expiresAt: new Date(Date.now() + 86_400_000) },
      create: {
        tableId: table.id,
        token,
        status: QrSessionStatus.ACTIVE,
        expiresAt: new Date(Date.now() + 86_400_000)
      }
    });

    await prisma.table.update({
      where: { id: table.id },
      data: { qrCodeUrl: `/api/v1/qr/${table.id}` }
    });
  }

  const menu = [
    {
      name: 'Garlic Butter Naan',
      description: 'Tandoor naan brushed with garlic butter and coriander',
      price: 4.5,
      category: MenuCategory.STARTER,
      spiceLevel: 0,
      allergyInfo: ['Gluten', 'Dairy'],
      isDeal: false
    },
    {
      name: 'Masala Papad',
      description: 'Crisp papad with onion, tomato, chilli and lime',
      price: 3.75,
      category: MenuCategory.STARTER,
      spiceLevel: 2,
      allergyInfo: [],
      isDeal: false
    },
    {
      name: 'Paneer Tikka',
      description: 'Charred paneer, peppers and mint chutney',
      price: 8.5,
      category: MenuCategory.STARTER,
      spiceLevel: 3,
      allergyInfo: ['Dairy'],
      isDeal: true
    },
    {
      name: 'Butter Chicken',
      description: 'Tandoor chicken in a slow tomato butter gravy',
      price: 13.5,
      category: MenuCategory.MAIN,
      spiceLevel: 2,
      allergyInfo: ['Dairy'],
      isDeal: false
    },
    {
      name: 'Chilli Garlic Noodles',
      description: 'Wok noodles with chilli, garlic and spring onion',
      price: 11,
      category: MenuCategory.MAIN,
      spiceLevel: 4,
      allergyInfo: ['Gluten', 'Soy'],
      isDeal: false
    },
    {
      name: 'Dal Makhani',
      description: 'Black lentils simmered overnight with butter and cream',
      price: 9.5,
      category: MenuCategory.MAIN,
      spiceLevel: 1,
      allergyInfo: ['Dairy'],
      isDeal: false
    },
    {
      name: 'Gulab Jamun',
      description: 'Warm milk dumplings in cardamom syrup',
      price: 5,
      category: MenuCategory.DESSERT,
      spiceLevel: 0,
      allergyInfo: ['Dairy', 'Gluten'],
      isDeal: false
    },
    {
      name: 'Mango Kulfi',
      description: 'Slow-churned mango kulfi with pistachio',
      price: 5.5,
      category: MenuCategory.DESSERT,
      spiceLevel: 0,
      allergyInfo: ['Dairy', 'Nuts'],
      isDeal: true
    },
    {
      name: 'Masala Chai',
      description: 'Black tea brewed with milk, ginger and cardamom',
      price: 3,
      category: MenuCategory.DRINK,
      spiceLevel: 0,
      allergyInfo: ['Dairy'],
      isDeal: false
    },
    {
      name: 'Fresh Lime Soda',
      description: 'Lime, soda and a pinch of black salt',
      price: 3.25,
      category: MenuCategory.DRINK,
      spiceLevel: 0,
      allergyInfo: [],
      isDeal: false
    }
  ];

  for (const item of menu) {
    const existing = await prisma.menu.findFirst({ where: { name: item.name } });
    if (existing) {
      await prisma.menu.update({ where: { id: existing.id }, data: item });
    } else {
      await prisma.menu.create({ data: item });
    }
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error: unknown) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
