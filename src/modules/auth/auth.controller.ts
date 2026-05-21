import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { loginSchema } from './auth.dto';

export class AuthController {
    constructor(private authService: AuthService) {}

    async login(req: Request, res: Response): Promise<Response> {
        try {
            const parsedData = loginSchema.safeParse(req.body);
            if (!parsedData.success) {
                return res.status(400).json({ error: 'Invalid input', details: parsedData.error.errors });
            }

            const { email, password } = parsedData.data;
            const result = await this.authService.execute({ email, password });
            return res.status(200).json(result);
        } catch (error: any) {
            return res.status(401).json({ error: error.message || 'Authentication failed' });
        }
    }

    async refresh(req: Request, res: Response): Promise<Response> {
        try {
            const { refreshToken } = req.body;

            if (!refreshToken) {
                return res.status(400).json({ error: 'Refresh token is required' });
            }

            const tokens = await this.authService.refresh(refreshToken);
            return res.status(200).json(tokens);
        } catch (error: any) {
            return res.status(401).json({ error: error.message || 'Invalid refresh token' });
        }
    }

    async logout(req: Request, res: Response): Promise<Response> {
        try {
            const { refreshToken } = req.body;
            if (!refreshToken) {
                return res.status(400).json({ error: 'Refresh token is required' });
            }
            await this.authService.logout(refreshToken);
            return res.status(200).json({ message: 'Logged out successfully' });
        } catch (error: any) {
            return res.status(400).json({ error: error.message || 'Logout failed' });
        }
    }
}