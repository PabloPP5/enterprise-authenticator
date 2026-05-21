import  { prisma } from '../../config/database';
import { RefreshToken } from '@prisma/client';

export class TokensRepository {
    async create(data: { userId: string; tokenHash: string; expiresAt: Date }): Promise<RefreshToken> {
        return prisma.refreshToken.create({ 
            data: {
                userId: data.userId,
                tokenHash: data.tokenHash,
                expiresAt: data.expiresAt,
            }
        });
    }

    async findByHash(tokenHash: string): Promise<RefreshToken | null> {
        return prisma.refreshToken.findUnique({ 
            where: { tokenHash },
            include : { user: true }, 
        });
    }

    async invalidate(id: string): Promise<void> {
        await prisma.refreshToken.update({
            where: { id },
            data: { revokedAt: new Date() },
        });
    }
}