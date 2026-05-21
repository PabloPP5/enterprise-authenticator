import { Router } from 'express';
import { UsersRepository } from './users.repository';
import { UsersService } from './user.service';
import { UsersController } from './user.controller';

const usersRouter = Router();

const usersRepository = new UsersRepository();
const usersService = new UsersService(usersRepository);
const usersController = new UsersController(usersService);

usersRouter.post('/', (req, res) => usersController.create(req, res));

export { usersRouter };