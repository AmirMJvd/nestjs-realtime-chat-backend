/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response, Request } from 'express';
import { QueryFailedError, OptimisticLockVersionMismatchError } from 'typeorm';

@Catch(QueryFailedError, OptimisticLockVersionMismatchError)
export class TypeormExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('DatabaseError');

  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'An unexpected database error occurred.';
    let errorType = 'Internal Server Error';

    if (exception instanceof OptimisticLockVersionMismatchError) {
      status = HttpStatus.CONFLICT;
      message =
        'The record has been modified by another user or process. Please reload the data and try again.';
      errorType = 'Optimistic Lock Conflict';
    } else if (exception instanceof QueryFailedError) {
      const rawError = exception as any;
      const errorCode = rawError.code;

      switch (errorCode) {
        case '23505':
          status = HttpStatus.CONFLICT;
          message = 'The record already exists (duplicate entry).';
          errorType = 'Unique Violation';
          break;

        case '23503':
          status = HttpStatus.BAD_REQUEST;
          message =
            'Cannot complete operation due to data dependencies (foreign key constraint).';
          errorType = 'Foreign Key Violation';
          break;

        case '23502':
          status = HttpStatus.BAD_REQUEST;
          message = 'Some required fields are missing.';
          errorType = 'NotNull Violation';
          break;

        case '22P02':
          status = HttpStatus.BAD_REQUEST;
          message = 'The provided data format is invalid.';
          errorType = 'Invalid Data Format';
          break;

        default:
          status = HttpStatus.INTERNAL_SERVER_ERROR;
          message = 'An error occurred while processing the database query.';
          errorType = 'Database Error';
          break;
      }
    }

    response.status(status).json({
      statusCode: status,
      error: errorType,
      message: message,
    });
  }
}
