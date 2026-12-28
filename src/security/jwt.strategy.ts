import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { EmployeeRepository } from '../features/employee/domain/repository/employee.repository';
import { AuthUser } from '../features/auth/domain/types/auth-user';

type AccessTokenPayload = {
  sub: string;
  email: string;
  type: 'access' | 'refresh';
};

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    private readonly employeeRepository: EmployeeRepository,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>('JWT_ACCESS_SECRET'),
    });
  }

  async validate(payload: AccessTokenPayload): Promise<AuthUser> {
    if (payload.type !== 'access') {
      throw new UnauthorizedException('Invalid access token');
    }

    const employee = await this.employeeRepository.findById(payload.sub);
    if (!employee) {
      throw new UnauthorizedException('Account was not found');
    }

    return {
      id: employee.id,
      email: employee.email,
      role: employee.role,
      mustChangePassword: employee.mustChangePassword,
    };
  }
}
