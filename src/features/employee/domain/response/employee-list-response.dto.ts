import { ApiProperty } from '@nestjs/swagger';
import { PaginationResponse } from '../../../../common/dto/pagination-response.dto';
import { EmployeeResponse } from './employee-response.dto';

export class EmployeeListResponse extends PaginationResponse<EmployeeResponse> {
  @ApiProperty({ type: [EmployeeResponse] })
  declare content: EmployeeResponse[];
}
