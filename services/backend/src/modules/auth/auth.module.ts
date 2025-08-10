import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { PrismaService } from '../../common/prisma.service';
import { UsersRepository } from './users.repository';
import { getJwtModuleOptions } from './jwt.config';

@Module({
  imports: [
    ConfigModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => getJwtModuleOptions(config),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, PrismaService, UsersRepository],
  exports: [JwtModule, UsersRepository],
})
export class AuthModule {}

