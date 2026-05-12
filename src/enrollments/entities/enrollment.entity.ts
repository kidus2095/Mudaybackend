import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, JoinColumn } from 'typeorm';
import { Course } from '../../courses/entities/course.entity';
import { User } from '../../users/entities/user.entity';

export enum EnrollmentStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

@Entity('enrollments')
export class Enrollment {
  @PrimaryGeneratedColumn()
  id!: number;

  // Applicant Information (filled at submission time)
  @Column()
  fullName!: string;

  @Column()
  email!: string;

  @Column()
  phone!: string;

  @Column({ nullable: true })
  companyName?: string;

  // Payment Proof
  @Column({ nullable: true })
  paymentScreenshot!: string;

  // Course & Status
  @ManyToOne(() => Course, { eager: true })
  course!: Course;

  @Column({ type: 'enum', enum: EnrollmentStatus, default: EnrollmentStatus.PENDING })
  status!: EnrollmentStatus;

  // Will be linked after approval
  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'userId' })
  user?: User;

  @Column({ nullable: true })
  userId?: number;

  // Progress tracking (for approved users)
  @Column({ type: 'json', nullable: true, default: '{}' })
  progress!: Record<number, boolean>;

  @CreateDateColumn()
  createdAt!: Date;

  @Column({ 
    type: 'timestamp', 
    default: () => 'CURRENT_TIMESTAMP', 
    onUpdate: 'CURRENT_TIMESTAMP' 
  })
  updatedAt!: Date;
}