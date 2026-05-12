import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Course } from './course.entity';

@Entity()
export class Lesson {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  title!: string;

  @Column()
  title_amh!: string;

  @Column()
  videoUrl!: string; // path like /uploads/videos/lesson-1.mp4
  
  @Column({ nullable: true })
  duration!: string;

  @ManyToOne(() => Course, (course) => course.lessons)
  course!: Course;
}