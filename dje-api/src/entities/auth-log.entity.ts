import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    ManyToOne,
    JoinColumn,
  } from 'typeorm';
  import { User } from './user.entity';
  
  export enum AuthLogAction {
    LOGIN_ATTEMPT = 'login_attempt',
    LOGIN_SUCCESS = 'login_success',
    LOGOUT = 'logout',
  }
  
  @Entity('auth_logs')
  export class AuthLog {
    @PrimaryGeneratedColumn()
    id: number;
  
    @Column({ type: 'int', nullable: true })
    userId: number | null;
  
    @ManyToOne(() => User, (user) => user.authLogs, { nullable: true })
    @JoinColumn({ name: 'userId' })
    user: User | null;
  
    @Column({ type: 'enum', enum: AuthLogAction })
    action: AuthLogAction;
  
    @Column({ type: 'varchar', length: 45, nullable: true })
    ipAddress: string;
  
    @Column({ type: 'text', nullable: true })
    userAgent: string;
  
    @CreateDateColumn()
    createdAt: Date;
  }
  
  