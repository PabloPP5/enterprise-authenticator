import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

interface TokenPayload {
    sub: string;
    iat: number;
    exp: number;
}

export function authenticate(req: Request, res: Response, next: NextFunction) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Authorization header missing or malformed' });
    }

    const [, token] = authHeader.split(' ');

    try {
        const jwtSecret = process.env.JWT_SECRET || '';
        const decoded = jwt.verify(token, jwtSecret);
        const { sub } = decoded as TokenPayload;
        req.user = {
            id: sub,
         };
        return next();
    } catch (error) {
        return res.status(401).json({ error: 'Invalid or expired token' });
    }
}