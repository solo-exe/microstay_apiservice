import { applyDecorators } from '@nestjs/common'; // NestJS provides a utility for this!
import {
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
  ApiParam,
  ApiResponseProperty,
} from '@nestjs/swagger';
import { UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { JwtAuthGuard } from 'src/shared/guards/jwt.auth.guard';

export class DefaultSuccessResponse<T = undefined> {
  @ApiResponseProperty({ type: String, example: 'success' })
  status: string;

  @ApiResponseProperty({ type: String, example: 'Success message' })
  message: string;

  @ApiResponseProperty({ type: Boolean, example: true })
  success: boolean;

  data?: T | null;

  constructor(partial: Partial<DefaultSuccessResponse<T>>) {
    Object.assign(this, partial);
  }
}

export function SecuredPostOperation<T = undefined>(
  summary: string,
  responseMessage?: string,
  responseType?: T,
  secure: boolean = true,
) {
  const decorators = [
    ApiBearerAuth(),
    ApiOperation({ summary }),
    ApiResponse({
      status: HttpStatus.CREATED,
      description: responseMessage ?? 'The resource has been successfully created.',
      ...(responseType
        ? { type: DefaultSuccessResponse<typeof responseType> as any }
        : { type: DefaultSuccessResponse }),
    }),
    ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid input data.' }),
    HttpCode(HttpStatus.CREATED),
  ];

  // Add secure decorators only if secure is true
  if (secure)
    decorators.push(
      UseGuards(JwtAuthGuard),
      ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'User not authenticated.' }),
      ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'User not authorized.' }), // Generic forbidden
    );
  return applyDecorators(...decorators);
}

export function SecuredGetOperation<T = undefined>(
  summary: string,
  responseMessage?: string,
  responseType?: T,
  secure: boolean = true,
  params?: { name: string; description: string }[],
) {
  const decorators = [
    ApiBearerAuth(),
    ApiOperation({ summary }),
    ApiResponse({
      status: HttpStatus.OK,
      description: responseMessage ?? 'Resource retrieved successfully.',
      ...(responseType
        ? { data: { type: DefaultSuccessResponse<typeof responseType> } }
        : { type: DefaultSuccessResponse }),
    }),
    HttpCode(HttpStatus.OK),
  ];

  if (secure)
    decorators.push(
      UseGuards(JwtAuthGuard),
      ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'User not authenticated.' }),
      ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'User not authorized.' }),
    );

  if (params && params.length) {
    params.map((e) =>
      decorators.push(
        ApiParam({
          name: e.name,
          required: true,
          type: Number,
          description: e.description,
        }),
      ),
    );
  }
  return applyDecorators(...decorators);
}

export function SecuredPatchOperation<T = undefined>(
  summary: string,
  responseMessage?: string,
  responseType?: T,
  secure: boolean = true,
  params?: { name: string; description: string }[],
) {
  const decorators = [
    ApiBearerAuth(),
    ApiOperation({ summary }),
    ApiResponse({
      status: HttpStatus.OK,
      description: responseMessage ?? 'Update successfull.',
      ...(responseType
        ? { type: DefaultSuccessResponse<typeof responseType> as any }
        : { type: DefaultSuccessResponse }),
    }),
    ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid input data.' }),
    ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Resource not found.' }),
    HttpCode(HttpStatus.OK),
  ];

  if (secure) {
    decorators.push(
      UseGuards(JwtAuthGuard),
      ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'User not authenticated.' }),
      ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'User not authorized.' }),
    );
  }
  if (params && params.length) {
    params.map((e) =>
      decorators.push(
        ApiParam({
          name: e.name,
          required: true,
          type: Number,
          description: e.description,
        }),
      ),
    );
  }
  return applyDecorators(...decorators);
}

export function SecuredPutOperation<T = undefined>(
  summary: string,
  responseMessage?: string,
  responseType?: T,
  secure: boolean = true,
  params?: { name: string; description: string }[],
) {
  const decorators = [
    ApiBearerAuth(),
    ApiOperation({ summary }),
    ApiResponse({
      status: HttpStatus.OK,
      description: responseMessage ?? 'The resource has been successfully updated.',
      ...(responseType
        ? { type: DefaultSuccessResponse<typeof responseType> as any }
        : { type: DefaultSuccessResponse }),
    }),
    ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid input data.' }),
    ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Resource not found.' }),
    HttpCode(HttpStatus.OK),
  ];

  if (secure) {
    decorators.push(
      UseGuards(JwtAuthGuard),
      ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'User not authenticated.' }),
      ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'User not authorized.' }),
    );
  }
  if (params && params.length) {
    params.map((e) =>
      decorators.push(
        ApiParam({
          name: e.name,
          required: true,
          type: Number,
          description: e.description,
        }),
      ),
    );
  }
  return applyDecorators(...decorators);
}

export function SecuredDeleteOperation<T = undefined>(
  summary: string,
  responseMessage?: string,
  responseType?: T,
  secure: boolean = true,
  params?: { name: string; description: string }[],
) {
  const decorators = [
    ApiBearerAuth(),
    ApiOperation({ summary }),
    ApiResponse({
      status: HttpStatus.OK,
      description: responseMessage ?? 'The resource has been successfully deleted.',
      ...(responseType
        ? { type: DefaultSuccessResponse<typeof responseType> as any }
        : { type: DefaultSuccessResponse }),
    }),
    ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Resource not found.' }),
    HttpCode(HttpStatus.NO_CONTENT),
  ];

  if (secure) {
    decorators.push(
      UseGuards(JwtAuthGuard),
      ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'User not authenticated.' }),
      ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'User not authorized.' }),
    );
  }
  if (params && params.length) {
    params.map((e) =>
      decorators.push(
        ApiParam({
          name: e.name,
          required: true,
          type: Number,
          description: e.description,
        }),
      ),
    );
  }
  return applyDecorators(...decorators);
}

export function SwaggerPaginationDecorator(input: {
  searchDescription?: string;
  sortBy?: boolean;
  sortOrder?: boolean;
}) {
  const { searchDescription, sortBy, sortOrder } = input;
  const decorators = [
    ApiQuery({
      name: 'page',
      required: false,
      type: Number,
      description: 'Page number for pagination',
    }),
    ApiQuery({
      name: 'limit',
      required: false,
      type: Number,
      description: 'Number of items per page',
    }),
    ApiQuery({
      name: 'search',
      required: false,
      type: String,
      description: searchDescription ?? 'Search term.',
    }),
  ];
  if (sortBy)
    decorators.push(
      ApiQuery({
        name: 'sortBy',
        required: false,
        type: String,
        description: 'Field to sort',
      }),
    );
  if (sortOrder)
    decorators.push(
      ApiQuery({
        name: 'sortOrder',
        required: false,
        enum: ['ASC', 'DESC'],
        description: 'Sort order',
      }),
    );
  return applyDecorators(...decorators);
}
