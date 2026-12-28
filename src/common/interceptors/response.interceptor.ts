import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  StreamableFile,
} from '@nestjs/common';
import { Observable, map } from 'rxjs';
import { ApiResponseDto } from '../dto/api-response.dto';

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<
  T,
  ApiResponseDto<T> | StreamableFile
> {
  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiResponseDto<T> | StreamableFile> {
    const http = context.switchToHttp();
    const response = http.getResponse<{ statusCode: number }>();

    return next.handle().pipe(
      map((data) => {
        if (data instanceof StreamableFile) {
          return data;
        }

        if (this.isAlreadyWrapped(data)) {
          return data as ApiResponseDto<T>;
        }

        const statusCode = response.statusCode ?? 200;
        return ApiResponseDto.success(
          statusCode,
          (data === undefined ? null : data) as T,
        );
      }),
    );
  }

  private isAlreadyWrapped(data: unknown): data is ApiResponseDto<unknown> {
    return (
      typeof data === 'object' &&
      data !== null &&
      'statusCode' in data &&
      'message' in data &&
      'data' in data
    );
  }
}
