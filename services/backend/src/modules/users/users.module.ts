import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersRepository } from '../auth/users.repository';
import { AuthModule } from '../auth/auth.module';
import { JwtAuthGuard } from '../../common/auth.guard';

@Module({
  imports: [AuthModule],
  controllers: [UsersController],
  providers: [JwtAuthGuard],
})
export class UsersModule {}

