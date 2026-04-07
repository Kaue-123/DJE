import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
  } from 'typeorm';
  
  @Entity('dje_tokens')
  export class DjeToken {
    @PrimaryGeneratedColumn()
    id: number;
  
    @Column({ type: 'text' })
    accessToken: string;
  
    @Column({ type: 'text', nullable: true })
    refreshToken: string;
  
    @Column({ type: 'timestamp' })
    expiresAt: Date; 
  
    @Column({ type: 'timestamp', nullable: true })
    refreshTokenExpiresAt: Date; 
  
    @CreateDateColumn()
    createdAt: Date;
  
    @UpdateDateColumn()
    updatedAt: Date;
  }