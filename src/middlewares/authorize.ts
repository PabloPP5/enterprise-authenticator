import { Request, Response, NextFunction } from 'express';
import { UsersRepository } from '@/modules/users/users.repository';

const usersRepository = new UsersRepository();

export function authorize(requiredPermissions: string) {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            if (!req.user || !req.user.id) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const userPermissions = await usersRepository.getUserPermissions(req.user.id);
            const hasPermission = userPermissions.includes(requiredPermissions);

            if (!hasPermission) {
                return res.status(403).json({ error: 'Forbidden' });
            }
            
            return next();
        } catch (error) {
            console.error('Authorization error:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    };
}