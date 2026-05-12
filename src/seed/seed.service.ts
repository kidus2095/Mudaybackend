import { Injectable, OnApplicationBootstrap, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User, Role } from '../users/entities/user.entity';

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async onApplicationBootstrap() {
    await this.createAdminUser();
  }

  async createAdminUser() {
    try {
      const adminEmail = 'admin@muday.com';

      const existingAdmin = await this.userRepo.findOne({
        where: { email: adminEmail },
      });

      if (existingAdmin) {
        this.logger.log('✅ Admin user already exists.');
        return;
      }

      const hashedPassword = await bcrypt.hash('Admin@123$$', 10);

      const admin = this.userRepo.create({
        name: 'System Admin',
        email: adminEmail,
        password: hashedPassword,
        phone: '+251924336003',
        companyName: 'Muday Studio',
        role: Role.ADMIN,
      });

      await this.userRepo.save(admin);

      this.logger.log('🎉 Admin user created successfully!');
      this.logger.log(`Email: ${adminEmail}`);
      this.logger.log(`Password: Admin@123$$`);

    } catch (error) {
      this.logger.error('Failed to create admin user', error);
    }
  }
}