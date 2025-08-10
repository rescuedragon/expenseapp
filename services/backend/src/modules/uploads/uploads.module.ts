import { Module } from '@nestjs/common';
import { UploadsController } from './uploads.controller';
import { JwtAuthGuard } from '../../common/auth.guard';
import { AuthModule } from '../auth/auth.module';
import { PrismaService } from '../../common/prisma.service';

@Module({
  imports: [AuthModule],
  controllers: [UploadsController],
  providers: [JwtAuthGuard, PrismaService],
})
export class UploadsModule {}

