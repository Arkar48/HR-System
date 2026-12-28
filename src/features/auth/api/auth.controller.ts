import {
  Body,
  Controller,
  Get,
  Post,
  Put,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { AllowTempPassword } from '../../../common/decorators/allow-temp-password.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { ApiDataResponse } from '../../../common/decorators/api-data-response.decorator';
import { Public } from '../../../common/decorators/public.decorator';
import { EmployeeResponse } from '../../employee/domain/response/employee-response.dto';
import { ChangePasswordDto } from '../domain/request/change-password.dto';
import { ForgotPasswordDto } from '../domain/request/forgot-password.dto';
import { LoginDto } from '../domain/request/login.dto';
import { RefreshTokenDto } from '../domain/request/refresh-token.dto';
import { ResetPasswordDto } from '../domain/request/reset-password.dto';
import { MessageResponse } from '../domain/response/message-response.dto';
import { TokenResponse } from '../domain/response/token-response.dto';
import { AttachmentType } from '../../../common/enum/attachment-type.enum';
import {
  ATTACHMENT_MAX_FILES,
  attachmentMulterOptions,
} from '../../../config/file-storage';
import { EmployeeService } from '../../employee/domain/service/employee.service';
import { UpdateOwnProfileDto } from '../../employee/domain/request/update-own-profile.dto';
import { AuthService } from '../domain/service/auth.service';
import { AuthUser } from '../domain/types/auth-user';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly employees: EmployeeService,
  ) {}

  @Public()
  @Post('login')
  @ApiOperation({ summary: 'Login with email and password' })
  @ApiDataResponse(TokenResponse)
  login(@Body() dto: LoginDto): Promise<TokenResponse> {
    return this.authService.login(dto);
  }

  @Public()
  @Post('refresh')
  @ApiOperation({ summary: 'Get a new access token using a refresh token' })
  @ApiDataResponse(TokenResponse)
  refresh(@Body() dto: RefreshTokenDto): Promise<TokenResponse> {
    return this.authService.refresh(dto);
  }

  @AllowTempPassword()
  @ApiBearerAuth()
  @Post('change-password')
  @ApiOperation({
    summary: 'Change password (required on first login with temporary password)',
  })
  @ApiDataResponse(MessageResponse)
  changePassword(
    @CurrentUser() user: AuthUser,
    @Body() dto: ChangePasswordDto,
  ): Promise<MessageResponse> {
    return this.authService.changePassword(user, dto);
  }

  @Public()
  @Post('forgot-password')
  @ApiOperation({ summary: 'Send a 6-digit OTP to the user Gmail' })
  @ApiDataResponse(MessageResponse)
  forgotPassword(@Body() dto: ForgotPasswordDto): Promise<MessageResponse> {
    return this.authService.forgotPassword(dto);
  }

  @Public()
  @Post('reset-password')
  @ApiOperation({ summary: 'Reset password with OTP and new password' })
  @ApiDataResponse(MessageResponse)
  resetPassword(@Body() dto: ResetPasswordDto): Promise<MessageResponse> {
    return this.authService.resetPassword(dto);
  }

  @ApiBearerAuth()
  @Get('profile')
  @ApiOperation({ summary: 'Get the logged-in user profile' })
  @ApiDataResponse(EmployeeResponse)
  profile(@CurrentUser() user: AuthUser): Promise<EmployeeResponse> {
    return this.authService.profile(user);
  }

  @ApiBearerAuth()
  @Put('profile')
  @ApiOperation({
    summary:
      'Update your own profile (name, phone, photo). Job, role, email, and reports-to cannot be changed here.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        firstName: { type: 'string' },
        lastName: { type: 'string' },
        phone: { type: 'string' },
        attachmentType: {
          type: 'string',
          enum: Object.values(AttachmentType),
          default: AttachmentType.PHOTO,
        },
        files: {
          type: 'array',
          items: { type: 'string', format: 'binary' },
        },
      },
    },
  })
  @UseInterceptors(
    FilesInterceptor('files', ATTACHMENT_MAX_FILES, attachmentMulterOptions),
  )
  @ApiDataResponse(EmployeeResponse)
  updateProfile(
    @CurrentUser() user: AuthUser,
    @Body() dto: UpdateOwnProfileDto,
    @UploadedFiles() files: Express.Multer.File[],
  ): Promise<EmployeeResponse> {
    return this.employees.updateOwnProfile(user.id, dto, files);
  }
}
