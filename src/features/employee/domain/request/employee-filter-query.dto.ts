import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsEmail,
  IsEnum,
  IsIn,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { PaginationQueryDto } from '../../../../common/dto/pagination-query.dto';
import { EmployeeRole } from '../../../../common/enum/employee-role.enum';
import { EmployeeStatus } from '../../../../common/enum/employee-status.enum';

const emptyToUndefined = ({ value }: { value: unknown }) =>
  value === '' ? undefined : value;

export class EmployeeFilterQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    example: 'arkar',
    description: 'Search first name, last name, email, and employee code',
  })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  @MaxLength(100)
  search?: string;

  @ApiPropertyOptional({ example: 'EMP-001' })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  @MaxLength(50)
  employeeCode?: string;

  @ApiPropertyOptional({ example: 'Arkar' })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  @MaxLength(100)
  firstName?: string;

  @ApiPropertyOptional({ example: 'Nyein' })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  @MaxLength(100)
  lastName?: string;

  @ApiPropertyOptional({ example: 'arkar@company.com' })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ example: '912345678' })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  @MaxLength(30)
  phone?: string;

  @ApiPropertyOptional({ example: 'HR Officer' })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  @MaxLength(100)
  jobTitle?: string;

  @ApiPropertyOptional({ example: 'Human Resources Manager' })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  @MaxLength(100)
  position?: string;

  @ApiPropertyOptional({ enum: EmployeeRole })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsEnum(EmployeeRole)
  role?: EmployeeRole;

  @ApiPropertyOptional({ description: 'Filter by manager employee id' })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsUUID()
  reportsToId?: string;

  @ApiPropertyOptional({ example: 'Human Resources' })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  @MaxLength(100)
  department?: string;

  @ApiPropertyOptional({ enum: EmployeeStatus })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsEnum(EmployeeStatus)
  status?: EmployeeStatus;

  @ApiPropertyOptional({ example: '2026-01-01' })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsDateString()
  hireDateFrom?: string;

  @ApiPropertyOptional({ example: '2026-12-31' })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsDateString()
  hireDateTo?: string;

  @ApiPropertyOptional({ example: '2026-01-01' })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsDateString()
  createdFrom?: string;

  @ApiPropertyOptional({ example: '2026-12-31' })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsDateString()
  createdTo?: string;

  @ApiPropertyOptional({
    example: 'createdAt',
    enum: [
      'createdAt',
      'updatedAt',
      'firstName',
      'lastName',
      'email',
      'employeeCode',
      'department',
      'jobTitle',
      'position',
      'role',
      'hireDate',
      'status',
    ],
  })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsIn([
    'createdAt',
    'updatedAt',
    'firstName',
    'lastName',
    'email',
    'employeeCode',
    'department',
    'jobTitle',
    'position',
    'role',
    'hireDate',
    'status',
  ])
  sortBy?: string = 'createdAt';

  @ApiPropertyOptional({ example: 'DESC', enum: ['ASC', 'DESC'] })
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.toUpperCase() : value,
  )
  @IsIn(['ASC', 'DESC'])
  sortOrder?: 'ASC' | 'DESC' = 'DESC';
}
