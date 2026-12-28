import { ApiProperty } from '@nestjs/swagger';

export class PaginationResponse<T> {
  @ApiProperty({ isArray: true })
  content: T[];

  @ApiProperty({ example: 1 })
  pageNumber: number;

  @ApiProperty({ example: 10 })
  pageSize: number;

  @ApiProperty({ example: 0 })
  offset: number;

  @ApiProperty({ example: 42 })
  totalElements: number;

  @ApiProperty({ example: 5 })
  totalPages: number;

  static of<T>(
    content: T[],
    pageNumber: number,
    pageSize: number,
    totalElements: number,
  ): PaginationResponse<T> {
    const response = new PaginationResponse<T>();
    response.content = content;
    response.pageNumber = pageNumber;
    response.pageSize = pageSize;
    response.offset = (pageNumber - 1) * pageSize;
    response.totalElements = totalElements;
    response.totalPages =
      pageSize > 0 ? Math.ceil(totalElements / pageSize) : 0;
    return response;
  }
}
