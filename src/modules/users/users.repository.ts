import { prisma } from '../../config/database';
import { Prisma, User } from '@prisma/client';

export class UsersRepository {
  async create(data: Prisma.UserCreateInput): Promise<User> {
    return prisma.user.create({ data });
    }

  async findByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { email } });
    }
  
  async findById(id: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { id } });
    }

  async updateOrganization(userId: string, orgId: string | null): Promise<User> {
    return prisma.user.update({
      where: { id: userId },
      data: { orgId },
    });
    }

  async getUserPermissions(userId: string): Promise<string[]> {
    const userWithPermissions = await prisma.user.findUnique({
        where: { id: userId },
        include: {
            roles: {
                include: {
                    role: {
                        include: {
                            permissions: {
                                include: {
                                    permission: true,
                                },
                            },
                        },
                    },
                },
            },
        },
    });

    if (!userWithPermissions) {
        return [];
    }

    const permissions = userWithPermissions.roles.flatMap(userRole =>
        userRole.role.permissions.map(rolePerm => 
            `${rolePerm.permission.action}:${rolePerm.permission.resource}`
    )
    );
    return [...new Set(permissions)];
    }
}