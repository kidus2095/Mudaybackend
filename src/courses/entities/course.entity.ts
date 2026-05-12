import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Lesson } from './lesson.entity';

@Entity()
export class Course {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  title!: string;
@Column()
  title_amh!: string;

  @Column({ nullable: true })
  description!: string;
  
  @Column({ nullable: true })
  description_amh!: string;

  @Column({ nullable: true })
  introVideoUrl!: string; // e.g., YouTube embed or uploaded video path

  @Column({ default: 0 })
  price!: number;

  @Column({ default: 0 })
  lessonCount!: number;

  @OneToMany(() => Lesson, (lesson) => lesson.course, { cascade: true })
  lessons!: Lesson[];
}