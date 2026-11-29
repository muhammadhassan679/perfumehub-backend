import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';

@Injectable()
export class TransformInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const now = Date.now();
    const req = context.switchToHttp().getRequest();
    console.log(`[Request Flow - 3. Interceptor (Pre)] Handling ${req.method} ${req.url}`);

    return next.handle().pipe(
      tap(() => {
        console.log(`[Request Flow - 5. Interceptor (Post)] Completed in ${Date.now() - now}ms`);
      }),
      map((data) => ({
        success: true,
        statusCode: 200,
        data,
      })),
    );
  }
}
