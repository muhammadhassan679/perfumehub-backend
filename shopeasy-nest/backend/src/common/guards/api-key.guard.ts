import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Request } from 'express';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    console.log(`[Request Flow - 2. Guard] Checking access guard for ${request.method} ${request.url}`);

    if (request.headers['x-admin-check'] === 'blocked') {
      throw new UnauthorizedException('Access blocked by Guard');
    }

    return true;
  }
}
