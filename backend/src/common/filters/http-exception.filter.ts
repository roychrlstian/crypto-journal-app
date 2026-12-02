import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const isHttpException = exception instanceof HttpException;

    const status = isHttpException
      ? exception.getStatus()
      : 500;
    
    const exceptionResponse = isHttpException
      ? exception.getResponse()
      : null;

    const message = !isHttpException
      ? 'Internal server error'
      : typeof exceptionResponse === 'string'
        ? exceptionResponse
        : exceptionResponse !== null &&
            typeof exceptionResponse === 'object' &&
            'message' in exceptionResponse
          ? String(exceptionResponse.message)
          : exception.message;

    const path = request.originalUrl || request.url;

    if (status >= 500) {
      this.logger.error(
        `${request.method} ${path} -> ${status}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    response.status(status).json({
      statusCode: status,
      message,
      timestamp: new Date().toISOString(),
      path,
    });
  }
}