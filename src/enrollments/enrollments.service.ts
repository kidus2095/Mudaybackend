// src/enrollments/enrollments.service.ts
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Enrollment, EnrollmentStatus } from './entities/enrollment.entity';
import { Course } from '../courses/entities/course.entity';
import { User, Role } from '../users/entities/user.entity';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';
import { EmailService } from '../common/services/email.service';

@Injectable()
export class EnrollmentsService {
  constructor(
    @InjectRepository(Enrollment) private enrollmentRepo: Repository<Enrollment>,
    @InjectRepository(Course) private courseRepo: Repository<Course>,
    @InjectRepository(User) private userRepo: Repository<User>,
    private readonly emailService: EmailService,
  ) {}

  async createEnrollment(dto: {
    courseId: number;
    fullName: string;
    email: string;
    phone: string;
    companyName?: string;
    paymentScreenshot: string;
  }) {
    const course = await this.courseRepo.findOneBy({ id: dto.courseId });
    if (!course) throw new NotFoundException('Course not found');

    const enrollment = this.enrollmentRepo.create({
      fullName: dto.fullName,
      email: dto.email.toLowerCase().trim(),
      phone: dto.phone.trim(),
      companyName: dto.companyName?.trim(),
      paymentScreenshot: dto.paymentScreenshot,
      course,
      status: EnrollmentStatus.PENDING,
      progress: {},
    });

    return this.enrollmentRepo.save(enrollment);
  }
// src/enrollments/enrollments.service.ts

async approveEnrollment(enrollmentId: number) {
  const enrollment = await this.enrollmentRepo.findOne({
    where: { id: enrollmentId },
    relations: ['course'],
  });

  if (!enrollment) throw new NotFoundException('Enrollment not found');
  if (enrollment.status === EnrollmentStatus.APPROVED) {
    throw new BadRequestException('This application is already approved');
  }

  const generatedPassword = randomBytes(10).toString('hex');
  const hashedPassword = await bcrypt.hash(generatedPassword, 10);

  // Create User
  const newUser = this.userRepo.create({
    name: enrollment.fullName,
    email: enrollment.email,
    phone: enrollment.phone,
    companyName: enrollment.companyName,
    password: hashedPassword,
    role: Role.USER,
  });

  const savedUser = await this.userRepo.save(newUser);

  // Update enrollment
  enrollment.user = savedUser;
  enrollment.userId = Number(savedUser.id);
  enrollment.status = EnrollmentStatus.APPROVED;

  await this.enrollmentRepo.save(enrollment);

  // === SEND EMAIL WITH BETTER ERROR HANDLING ===
  try {
    console.log(`📧 Attempting to send welcome email to ${savedUser.email}`);

    await this.emailService.sendWelcomeEmail(
      savedUser.email,
      savedUser.name,
      savedUser.email,
      generatedPassword,
      enrollment.course?.title || 'the course'
    );

    console.log(`✅ Welcome email sent successfully to ${savedUser.email}`);
  } catch (emailError) {
    console.error(' Failed to send welcome email:', emailError);
    // We still continue - don't fail the whole approval because of email
  }

  return {
    message: 'Enrollment approved successfully.',
    note: 'Login credentials email may have failed to send. Check server logs.',
    userEmail: savedUser.email,
  };
}
  async getPendingEnrollments() {
    return this.enrollmentRepo.find({
      where: { status: EnrollmentStatus.PENDING },
      relations: ['course'],
      order: { createdAt: 'DESC' },
    });
  }
  async getApprovedEnrollments() {
    return this.enrollmentRepo.find({
      where: { status: EnrollmentStatus.APPROVED },
      relations: ['course'],
      order: { createdAt: 'DESC' },
    });
  }
    // Get current logged-in user's active enrollment
  async getMyProgress(userId: number) {
    const enrollment = await this.enrollmentRepo.findOne({
      where: { 
        userId: userId,
        status: EnrollmentStatus.APPROVED 
      },
      relations: ['course', 'course.lessons'],
      order: { createdAt: 'DESC' },
    });

    if (!enrollment) {
      throw new NotFoundException('No active enrollment found. Please contact admin.');
    }

    return enrollment;
  }
 // In enrollments.service.ts

  // Mark a lesson as completed - Updated to accept userId for security
  async completeLesson(enrollmentId: number, lessonId: number, userId: number) {
    const enrollment = await this.enrollmentRepo.findOne({
      where: { 
        id: enrollmentId,
        userId: userId   // Important: Ensure the user owns this enrollment
      },
      relations: ['course', 'course.lessons'],
    });

    if (!enrollment) throw new NotFoundException('Enrollment not found or access denied');

    if (enrollment.status !== EnrollmentStatus.APPROVED) {
      throw new BadRequestException('Enrollment is not approved');
    }

    // Verify the lesson belongs to this course
    const lessonExists = enrollment.course.lessons.some(l => l.id === lessonId);
    if (!lessonExists) {
      throw new BadRequestException('Lesson not found in this course');
    }

    // Initialize progress if null
    if (!enrollment.progress) {
      enrollment.progress = {};
    }

    // Mark lesson as completed
    enrollment.progress[lessonId] = true;

    await this.enrollmentRepo.save(enrollment);

    return {
      message: 'Lesson marked as completed successfully',
      progress: enrollment.progress,
    };
  }
}