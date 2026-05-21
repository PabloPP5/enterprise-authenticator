import jwt from 'jsonwebtoken';
import {createHash, randomBytes} from 'crypto';
import { TokensRepository } from './tokens.repository';

export class TokensService {
    private jwtSecret: string;

    constructor(private tokensRepository: TokensRepository) {
        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET is not defined');
        }
        this.jwtSecret = process.env.JWT_SECRET;
    }

    generateAccessToken(userId: string): string {
        return jwt.sign({}, this.jwtSecret, {
            subject: userId,
            expiresIn: '15m',
        });
    }

    async generateRefreshToken(userId: string): Promise<string> {
        const rawToken = randomBytes(40).toString('hex');
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);
        const tokenHash = createHash('sha256').update(rawToken).digest('hex');

        await this.tokensRepository.create({
            userId,
            tokenHash,
            expiresAt,
        });
        return rawToken;
    }
}