import { UsersRepository } from "./users.repository";
import { CreateUserDTO } from "./users.dto";
import bcrypt from 'bcrypt';

export class UsersService {
    constructor(private usersRepository: UsersRepository) {}

    async execute({ email, password }: CreateUserDTO) {
        const existingUser = await this.usersRepository.findByEmail(email);
        if (existingUser) {
            throw new Error('User with this email already exists');
        }

        const hashedPassword = await bcrypt.hash(password, 8);

        const user = await this.usersRepository.create({
            email,
            passwordHash: hashedPassword,
        });

        return { id: user.id, email: user.email, createdAt: user.createdAt };
    }
}