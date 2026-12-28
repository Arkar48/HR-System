import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { MailService } from '../../../../config/mail.service';
import {
  compareSecret,
  generateOtp,
  hashSecret,
} from '../../../../common/utils/password.util';
import { EmployeeRepository } from '../../../employee/domain/repository/employee.repository';
import { EmployeeResponse } from '../../../employee/domain/response/employee-response.dto';
import { AuthUser } from '../types/auth-user';
import { ChangePasswordDto } from '../request/change-password.dto';
import { ForgotPasswordDto } from '../request/forgot-password.dto';
import { LoginDto } from '../request/login.dto';
import { RefreshTokenDto } from '../request/refresh-token.dto';
import { ResetPasswordDto } from '../request/reset-password.dto';
import { MessageResponse } from '../response/message-response.dto';
import { TokenResponse } from '../response/token-response.dto';

type TokenPayload = {
  sub: string;
  email: string;
  type: 'access' | 'refresh';
};

@Injectable()
export class AuthService {
  constructor(
    private readonly employees: EmployeeRepository,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly mail: MailService,
  ) {}

  async login(dto: LoginDto): Promise<TokenResponse> {
    const employee = await this.employees.findByEmail(dto.email);
    if (!employee) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const matches = await compareSecret(dto.password, employee.passwordHash);
    if (!matches) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return this.issueTokens(
      employee.id,
      employee.email,
      employee.mustChangePassword,
    );
  }

  async refresh(dto: RefreshTokenDto): Promise<TokenResponse> {
    let payload: TokenPayload;
    try {
      payload = await this.jwt.verifyAsync<TokenPayload>(dto.refreshToken, {
        secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    if (payload.type !== 'refresh') {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const employee = await this.employees.findById(payload.sub);
    if (!employee?.refreshTokenHash) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const matches = await compareSecret(dto.refreshToken, employee.refreshTokenHash);
    if (!matches) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    return this.issueTokens(
      employee.id,
      employee.email,
      employee.mustChangePassword,
    );
  }

  async changePassword(user: AuthUser, dto: ChangePasswordDto): Promise<MessageResponse> {
    const employee = await this.employees.findById(user.id);
    if (!employee) {
      throw new UnauthorizedException('Account was not found');
    }

    const matches = await compareSecret(dto.currentPassword, employee.passwordHash);
    if (!matches) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    employee.passwordHash = await hashSecret(dto.newPassword);
    employee.mustChangePassword = false;
    employee.refreshTokenHash = null;
    await this.employees.save(employee);

    return { info: 'Password changed successfully. Please log in again.' };
  }

  async forgotPassword(dto: ForgotPasswordDto): Promise<MessageResponse> {
    const employee = await this.employees.findByEmail(dto.email);
    if (employee) {
      const otp = generateOtp();
      employee.otpHash = await hashSecret(otp);
      employee.otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
      await this.employees.save(employee);
      await this.mail.sendPasswordOtp(
        employee.email,
        `${employee.firstName} ${employee.lastName}`,
        otp,
      );
    }

    return {
      info: 'If that email exists, a 6-digit OTP has been sent',
    };
  }

  async resetPassword(dto: ResetPasswordDto): Promise<MessageResponse> {
    const employee = await this.employees.findByEmail(dto.email);
    if (
      !employee?.otpHash ||
      !employee.otpExpiresAt ||
      employee.otpExpiresAt.getTime() < Date.now()
    ) {
      throw new UnauthorizedException('Invalid or expired OTP');
    }

    const matches = await compareSecret(dto.otp, employee.otpHash);
    if (!matches) {
      throw new UnauthorizedException('Invalid or expired OTP');
    }

    employee.passwordHash = await hashSecret(dto.newPassword);
    employee.mustChangePassword = false;
    employee.otpHash = null;
    employee.otpExpiresAt = null;
    employee.refreshTokenHash = null;
    await this.employees.save(employee);

    return { info: 'Password reset successfully. Please log in.' };
  }

  async profile(user: AuthUser): Promise<EmployeeResponse> {
    const employee = await this.employees.findById(user.id);
    if (!employee) {
      throw new UnauthorizedException('Account was not found');
    }
    return EmployeeResponse.from(employee);
  }

  private async issueTokens(
    employeeId: string,
    email: string,
    mustChangePassword: boolean,
  ): Promise<TokenResponse> {
    const accessExpires = this.config.get<string>('JWT_ACCESS_EXPIRES') ?? '15m';
    const refreshExpires = this.config.get<string>('JWT_REFRESH_EXPIRES') ?? '7d';

    const accessToken = await this.jwt.signAsync(
      { sub: employeeId, email, type: 'access' } satisfies TokenPayload,
      {
        secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET'),
        expiresIn: accessExpires as JwtSignOptions['expiresIn'],
      },
    );

    const refreshToken = await this.jwt.signAsync(
      { sub: employeeId, email, type: 'refresh' } satisfies TokenPayload,
      {
        secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
        expiresIn: refreshExpires as JwtSignOptions['expiresIn'],
      },
    );

    const employee = await this.employees.findById(employeeId);
    if (!employee) {
      throw new ForbiddenException('Account was not found');
    }
    employee.refreshTokenHash = await hashSecret(refreshToken);
    await this.employees.save(employee);

    return {
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
      expiresIn: this.expiresToSeconds(accessExpires),
      role: employee.role,
      mustChangePassword,
    };
  }

  private expiresToSeconds(expires: string): number {
    if (expires.endsWith('m')) {
      return Number(expires.slice(0, -1)) * 60;
    }
    if (expires.endsWith('h')) {
      return Number(expires.slice(0, -1)) * 60 * 60;
    }
    if (expires.endsWith('d')) {
      return Number(expires.slice(0, -1)) * 60 * 60 * 24;
    }
    return Number(expires) || 900;
  }
}
