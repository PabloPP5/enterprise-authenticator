import { UsersRepository } from "../users/users.repository";
import { TokensRepository } from "../tokens/tokens.repository";
import { TokensService } from "../tokens/tokens.service";
import { LoginDTO } from "./auth.dto";
import bcrypt from 'bcrypt';
import { createHash } from 'crypto';

export class AuthService {
    constructor(
        private usersRepository: UsersRepository,
        private tokensRepository: TokensRepository,
        private tokensService: TokensService,
    ) {}

    async execute({ email, password }: LoginDTO) {
        const user = await this.usersRepository.findByEmail(email);
        if (!user) {
            throw new Error('Invalid email or password');
        }

        const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
        if (!isPasswordValid) {
            throw new Error('Invalid email or password');
        }

        const accessToken = this.tokensService.generateAccessToken(user.id);
        const refreshToken = await this.tokensService.generateRefreshToken(user.id);

        return { user: { id: user.id, email: user.email }, accessToken, refreshToken };
    }

    async refresh(refreshToken: string) {
        const tokenHash = createHash('sha256').update(refreshToken).digest('hex');
        const tokenData = await this.tokensRepository.findByHash(tokenHash);

        if (!tokenData) {
            throw new Error('Refresh token not found');
        }

        if (tokenData.revokedAt) {
            throw new Error('Refresh token has been revoked');
        }

        if (new Date() > tokenData.expiresAt) {
            throw new Error('Refresh token has expired');
        }

        const newAccessToken = this.tokensService.generateAccessToken(tokenData.userId);
        await this.tokensRepository.invalidate(tokenData.id);
        const newRefreshToken = await this.tokensService.generateRefreshToken(tokenData.userId);

        return {
            accessToken: newAccessToken,
            refreshToken: newRefreshToken,
        };
    }

    async logout(refreshToken: string): Promise<void> {
        const tokenHash = createHash('sha256').update(refreshToken).digest('hex');
        const tokenData = await this.tokensRepository.findByHash(tokenHash);

        if (!tokenData) {
            throw new Error('Refresh token not found');
        }

        if (tokenData.revokedAt) {
            throw new Error('Refresh token already revoked');
        }

        await this.tokensRepository.invalidate(tokenData.id);
    }
}