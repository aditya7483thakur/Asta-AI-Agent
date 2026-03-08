import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';

@Injectable()
export class WebhookVerificationGuard implements CanActivate {
  constructor(private readonly configService: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();

    if (request.method !== 'GET') {
      return true;
    }

    const verifyToken = request.query['hub.verify_token'];
    const expectedToken = this.configService.get<string>('WHATSAPP_VERIFY_TOKEN');

    if (!expectedToken || verifyToken !== expectedToken) {
      throw new UnauthorizedException('Invalid webhook verify token.');
    }

    return true;
  }
}
