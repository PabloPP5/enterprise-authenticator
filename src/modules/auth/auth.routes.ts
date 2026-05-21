import { Router } from 'express';
import { UsersRepository } from '../users/users.repository';
import { TokensRepository } from '../tokens/tokens.repository';
import { TokensService } from '../tokens/tokens.service';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { loginRateLimiter } from '../../middlewares/rateLimiter';

const authRoutes = Router();

const usersRepository = new UsersRepository();
const tokensRepository = new TokensRepository();
const tokensService = new TokensService(tokensRepository);
const authService = new AuthService(usersRepository, tokensRepository, tokensService);
const authController = new AuthController(authService);

authRoutes.post('/login', (req, res) => authController.login(req, res));
authRoutes.post('/refresh', (req, res) => authController.refresh(req, res));
authRoutes.post('/logout', (req, res) => authController.logout(req, res));
authRoutes.post('/login', loginRateLimiter, (req, res) => authController.login(req, res));

export { authRoutes };