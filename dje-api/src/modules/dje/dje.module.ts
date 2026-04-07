import { Module } from '@nestjs/common';
import { DjeService } from './dje.service';
import { DjeController } from './dje.controller';
import { DjeAuthService } from './dje.auth.service';
import { HttpModule } from '@nestjs/axios';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DjeToken } from 'src/entities/dje-token.entity';

@Module({
  imports: [
    HttpModule,
    TypeOrmModule.forFeature([DjeToken])
  ],
  controllers: [DjeController],
  providers: [DjeService, DjeAuthService],
  exports: [DjeAuthService],
})
export class DjeModule {}
