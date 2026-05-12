import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { EnrollmentsService } from './enrollments.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { ParseIntPipe } from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('enrollments')
export class EnrollmentsController {
  constructor(private readonly enrollmentsService: EnrollmentsService) {}

  // ========================
  // PUBLIC: User submits enrollment (NO login required)
  // ========================
  @Post()
  @UseInterceptors(
    FileInterceptor('paymentScreenshot', {
      storage: diskStorage({
        destination: './uploads/payments',
        filename: (req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `payment-${uniqueSuffix}${extname(file.originalname)}`);
        },
      }),
    })
  )
  async createEnrollment(
    @Body('courseId') courseId: string,
    @Body('name') name: string,
    @Body('email') email: string,
    @Body('phone') phone: string,
    @Body('companyName') companyName: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) throw new BadRequestException('Payment screenshot is required');
    if (!courseId || !name || !email || !phone) {
      throw new BadRequestException('Missing required fields');
    }

    return this.enrollmentsService.createEnrollment({
      courseId: +courseId,
      fullName: name,
      email,
      phone,
      companyName: companyName || undefined,
      paymentScreenshot: file.path,
    });
  }

  // ========================
  // ADMIN ROUTES
  // ========================

  @Get('pending')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async getPendingEnrollments() {
    return this.enrollmentsService.getPendingEnrollments();
  }

  @Get('approved')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async getApprovedEnrollments() {
    return this.enrollmentsService.getApprovedEnrollments();
  }

  @Patch(':id/approve')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async approveEnrollment(@Param('id', ParseIntPipe) id: number) {
    return this.enrollmentsService.approveEnrollment(id);
  }

  // ========================
  // STUDENT ROUTES (Protected - for logged-in users)
  // ========================

   // Get current logged-in user's course progress
  @Get('my-progress')
  @UseGuards(JwtAuthGuard)
  async getMyProgress(@CurrentUser() user: any) {        // ← Recommended way
    return this.enrollmentsService.getMyProgress(user.id);
  }

  // Mark a lesson as completed
// In EnrollmentsController.ts
@Patch(':id/complete-lesson')
@UseGuards(JwtAuthGuard)
async completeLesson(
  @Param('id', ParseIntPipe) enrollmentId: number,
  @Body('lessonId') lessonId: number,
  @CurrentUser() user: any,
) {
  if (!lessonId) {
    throw new BadRequestException('lessonId is required');
  }
  return this.enrollmentsService.completeLesson(enrollmentId, lessonId, user.id);
}
}