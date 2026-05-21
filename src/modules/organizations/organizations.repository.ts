import { prisma } from '../../config/database';
import { Organization, Prisma } from '@prisma/client';

export class OrganizationsRepository {
    async create(data: Prisma.OrganizationCreateInput): Promise<Organization> {
        return prisma.organization.create({ data });
    }

    async findBySlug(slug: string): Promise<Organization | null> {
        return prisma.organization.findUnique({ where: { slug } });
    }

    async findById(id: string): Promise<Organization | null> {
        return prisma.organization.findUnique({ where: { id } });
    }

    async delete(id: string): Promise<void> {
        await prisma.organization.delete({ where: { id } });
    }
    
    async findAll(): Promise<Organization[]> {
        return prisma.organization.findMany();
    }
}