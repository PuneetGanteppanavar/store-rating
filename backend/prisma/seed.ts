import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const adminPasswordHash = await bcrypt.hash('Admin@123', 10);
  const ownerPasswordHash = await bcrypt.hash('Owner@123', 10);
  const userPasswordHash = await bcrypt.hash('User@1234', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      name: 'System Administrator User For Challenge',
      email: 'admin@example.com',
      address: 'Admin Street, City, State, Country',
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
    },
  });

  const owner = await prisma.user.upsert({
    where: { email: 'owner@example.com' },
    update: {},
    create: {
      name: 'Store Owner Account For Challenge App',
      email: 'owner@example.com',
      address: 'Owner Street, City, State, Country',
      passwordHash: ownerPasswordHash,
      role: 'STORE_OWNER',
    },
  });

  await prisma.user.upsert({
    where: { email: 'user@example.com' },
    update: {},
    create: {
      name: 'Normal User Account For Testing Ratings',
      email: 'user@example.com',
      address: 'User Street, City, State, Country',
      passwordHash: userPasswordHash,
      role: 'USER',
    },
  });

  await prisma.store.upsert({
    where: { email: 'store@example.com' },
    update: {},
    create: {
      name: 'Primary Test Store',
      email: 'store@example.com',
      address: 'Store Address, City, State, Country',
      ownerId: owner.id,
    },
  });

  console.log('Seed completed', { adminId: admin.id, ownerId: owner.id });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
