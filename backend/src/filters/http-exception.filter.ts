import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
} from '@nestjs/common';
import { Response } from 'express';

// Приводит ответ с ошибкой к формату из film.yml
@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    const status = exception.getStatus();
    const message = this.getMessage(exception);

    response.status(status).json({
      statusCode: status,
      message,
      error: message,
    });
  }

  // Получает текст ошибки из исключения
  private getMessage(exception: HttpException): string {
    const body = exception.getResponse();
    if (typeof body === 'string') {
      return body;
    }
    const { message } = body as { message?: string | string[] };
    // ValidationPipe присылает массив сообщений, одинаковые убираем
    if (Array.isArray(message)) {
      return [...new Set(message)].join(', ');
    }
    return message ?? exception.message;
  }
}
