import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Course } from './entities/course.entity';
import { Lesson } from './entities/lesson.entity';

@Injectable()
export class CoursesService {
  constructor(
    @InjectRepository(Course)
    private courseRepo: Repository<Course>,

    @InjectRepository(Lesson)
    private lessonRepo: Repository<Lesson>,
  ) {}

  // ✅ Create Course
  async createCourse(dto: {
    title: string;
    title_amh: string;
    description?: string;
    description_amh?: string;
    introVideoUrl?: string;
    price?: number;
  }) {
    const course = this.courseRepo.create({
      ...dto,
      lessonCount: 0,
    });

    return await this.courseRepo.save(course);
  }

  // ✅ Add Lesson + update lessonCount
  async addLesson(courseId: number, title: string, title_amh: string, videoUrl: string, duration: string) {
    if (!videoUrl) {
      throw new BadRequestException('Video is required');
    }

    const course = await this.courseRepo.findOne({
      where: { id: courseId },
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    const lesson = this.lessonRepo.create({
      title,
      title_amh,
      videoUrl,
      duration,
      course,
    });

    await this.lessonRepo.save(lesson);

    // 🔥 Keep lessonCount in sync
    course.lessonCount += 1;
    await this.courseRepo.save(course);

    return lesson;
  }

  // ✅ Get all courses with lessons
  async findAll() {
    return await this.courseRepo.find({
      relations: ['lessons'],
      order: { id: 'DESC' },
    });
  }

  async findOne(id: number) {
    const course = await this.courseRepo.findOne({
      where: { id },
      relations: ['lessons'],
    });

    if (!course) {
      throw new NotFoundException(`Course with ID ${id} not found`);
    }

    return course;
  }
}