import express, { NextFunction } from 'express';
import cors from 'cors';
import { usersRouter } from './modules/users/user.routes';
import { authRoutes } from './modules/auth/auth.routes';
import { organizationsRoutes } from './modules/organizations/organizations.routes';
import { authenticate } from './middlewares/authenticate';
import { errorHandler } from './middlewares/errorHandler';

const app = express();

app.use(cors());
app.use(express.json());
app.use('/auth', authRoutes);
app.use('/users', usersRouter);
app.use('/organizations', organizationsRoutes);

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.get('/me', authenticate, (req, res) => {
    return res.json({
        message: 'Authenticated user data',
        user: req.user.id,
    });
});

app.use(errorHandler);

export { app };