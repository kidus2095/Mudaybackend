import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EnrollmentsService } from './enrollments.service';
import { EnrollmentsController } from './enrollments.controller';
import { Enrollment } from './entities/enrollment.entity';
import { Course } from '../courses/entities/course.entity';
import { User } from '../users/entities/user.entity';
import { EmailService } from '../common/services/email.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Enrollment, Course, User]),
  ],
  controllers: [EnrollmentsController],
  providers: [EnrollmentsService, EmailService],
  exports: [EnrollmentsService],
})
export class EnrollmentsModule {}