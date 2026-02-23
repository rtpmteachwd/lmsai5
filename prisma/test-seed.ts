import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function test() {
  console.log('Prisma client:', prisma);
  console.log('Available models:', Object.keys(prisma));

  try {
    const users = await prisma.user.findMany();
    console.log('Found users:', users.length);
  } catch (error) {
    console.error('Error:', error);
  }

  await prisma.$disconnect();
}

test();
