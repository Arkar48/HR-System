import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { EmployeeModule } from '../employee/employee.module';
import { AuthController } from './api/auth.controller';
import { AuthService } from './domain/service/auth.service';
import { JwtStrategy } from '../../security/jwt.strategy';
import { JwtAuthGuard } from '../../security/jwt-auth.guard';
import { MustChangePasswordGuard } from '../../security/must-change-password.guard';
import { AdminSeeder } from '../../config/admin.seeder';

@Module({
  imports: [
    EmployeeModule,
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('JWT_ACCESS_SECRET'),
        signOptions: {
          expiresIn: (config.get<string>('JWT_ACCESS_EXPIRES') ?? '15m') as `${number}m`,
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    JwtStrategy,
    JwtAuthGuard,
    MustChangePasswordGuard,
    AdminSeeder,
  ],
  exports: [AuthService, JwtAuthGuard, MustChangePasswordGuard],
})
export class AuthModule {}
