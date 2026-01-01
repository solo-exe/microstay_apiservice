import { ExceptionFilter, Catch, ArgumentsHost, HttpStatus } from '@nestjs/common';
import { Response } from 'express';
import { ResponseFormatter } from 'src/helpers';

@Catch()
export class PaystackWebhookExceptionFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest();

    // Only apply this filter to Paystack webhook endpoint
    if (request.path === '/payment/webhook/paystack') {
      // Optionally log the error for debugging (audit interceptor will have already logged it)
      console.error('Paystack webhook exception filter caught error:', exception);
      // Always return success response to Paystack
      const successResponse = ResponseFormatter.success('Webhook processed successfully', null);
      return response.status(HttpStatus.OK).json(successResponse);
    }

    // For other endpoints, let the default exception handling take over
    throw exception;
  }
}
