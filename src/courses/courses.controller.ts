import { Controller, Post, Get, UseGuards, Body, Param, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CoursesService } from './courses.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('courses')
export class CoursesController {
  constructor(private coursesService: CoursesService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async createCourse(@Body() dto: any) {
    return this.coursesService.createCourse(dto);
  }

  @Post(':courseId/lessons')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async addLesson(
    @Param('courseId') courseId: string,
    @Body('title') title: string,
    @Body('title_amh') title_amh: string,
    @Body('videoUrl') videoUrl: string,
    @Body('duration') duration: string,
  ) {
    if (!title || !videoUrl) {
      throw new BadRequestException('Title and videoUrl are required');
    }

    return this.coursesService.addLesson(+courseId, title, title_amh, videoUrl, duration);
  }

  @Get()
  async getAllCourses() {
    return this.coursesService.findAll();
  }
  @Get(':id')
  async getCourse(@Param('id') id: string) {
    return this.coursesService.findOne(+id);
  }
}