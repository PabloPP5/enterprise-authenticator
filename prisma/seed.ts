import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import 'dotenv/config';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
    console.log('Seeding database...');

    const targetUserId = '83085327-407c-44a6-8fd1-283e1abb97e8';
    const permission = await prisma.permission.upsert({
        where: { action_resource: { action: 'delete', resource: 'organization' } },
        update: {},
        create: {
            action: 'delete',
            resource: 'organization',
        },
    });

    const adminRole = await prisma.role.create({
        data: {
            name: 'Admin',
        },
    });

    await prisma.rolePermission.create({
        data: {
            roleId: adminRole.id,
            permissionId: permission.id,
        },
    });

    await prisma.userRole.upsert({
        where: { userId_roleId: { userId: targetUserId, roleId: adminRole.id } },
        update: {},
        create: {
            userId: targetUserId,
            roleId: adminRole.id,
        },
    });

    console.log('Database seeded successfully');
}

main()
    .catch((e) => {
        console.error('Error seeding database:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });