import { ApiProperty } from '@nestjs/swagger';

export class ApiResponseDto<T> {
  @ApiProperty({ example: 200 })
  statusCode: number;

  @ApiProperty({ example: 'Success' })
  message: string;

  data: T | null;

  static success<T>(
    statusCode: number,
    data: T | null,
    message = 'Success',
  ): ApiResponseDto<T> {
    const response = new ApiResponseDto<T>();
    response.statusCode = statusCode;
    response.message = message;
    response.data = data;
    return response;
  }

  static error(statusCode: number, message: string): ApiResponseDto<null> {
    const response = new ApiResponseDto<null>();
    response.statusCode = statusCode;
    response.message = message;
    response.data = null;
    return response;
  }
}
