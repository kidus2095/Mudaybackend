import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { Repository, DataSource } from 'typeorm';
import { User, Role } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UsersService {
  private readonly userRepository: Repository<User>;

  constructor(private readonly dataSource: DataSource) {
    this.userRepository = this.dataSource.getRepository(User);
  }

  async create(createUserDto: CreateUserDto): Promise<User> {
    const existingUser = await this.userRepository.findOne({
      where: { email: createUserDto.email },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    const user = this.userRepository.create({
      ...createUserDto,
      role: Role.USER,        // Default role for new registrations
    });

    return this.userRepository.save(user);
  }

  async findByEmail(email: string) {
  return this.userRepository
    .createQueryBuilder('user')
    .addSelect('user.password') // 🔥 THIS FIXES IT
    .where('user.email = :email', { email })
    .getOne();
}

  async findById(id: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    return user;
  }

  // Admin only - get all users
  async findAll(): Promise<User[]> {
    return this.userRepository.find();
  }

  // Optional: Promote user to Admin
  async makeAdmin(userId: string): Promise<User> {
    const user = await this.findById(userId);
    user.role = Role.ADMIN;
    return this.userRepository.save(user);
  }
}