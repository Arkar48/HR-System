import { applyDecorators, Type } from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiExtraModels,
  ApiOkResponse,
  ApiProperty,
} from '@nestjs/swagger';

const wrappedTypes = new Map<string, Type>();

function createWrappedResponseType(dataType: Type, statusCode: number): Type {
  const name = `${dataType.name}ApiResponse${statusCode}`;
  const cached = wrappedTypes.get(name);
  if (cached) {
    return cached;
  }

  class WrappedApiResponse {
    @ApiProperty({ example: statusCode })
    statusCode: number;

    @ApiProperty({ example: 'Success' })
    message: string;

    @ApiProperty({ type: () => dataType })
    data: unknown;
  }

  Object.defineProperty(WrappedApiResponse, 'name', { value: name });
  wrappedTypes.set(name, WrappedApiResponse);
  return WrappedApiResponse;
}

export function ApiDataResponse(dataType: Type, status: 200 | 201 = 200) {
  const wrapped = createWrappedResponseType(dataType, status);
  const responseDecorator =
    status === 201
      ? ApiCreatedResponse({ type: wrapped })
      : ApiOkResponse({ type: wrapped });

  return applyDecorators(ApiExtraModels(dataType, wrapped), responseDecorator);
}

export function ApiEmptyDataResponse() {
  return ApiOkResponse({
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 200 },
        message: { type: 'string', example: 'Success' },
        data: { nullable: true, example: null },
      },
    },
  });
}
