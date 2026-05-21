import { Request, Response } from 'express';
import { UsersService } from './user.service';
import { createUserSchema } from './users.dto';

export class UsersController {
    constructor(private usersService: UsersService) {}

    async create(req: Request, res: Response) {
        try {
            const parsedData = createUserSchema.safeParse(req.body);
            if (!parsedData.success) {
                return res.status(400).json({ error: 'Invalid input', details: parsedData.error.errors });
            }

            const { email, password } = parsedData.data;
            const user = await this.usersService.execute({ email, password });
            return res.status(201).json(user);
        } catch (error) {
            console.error('Error creating user:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
}