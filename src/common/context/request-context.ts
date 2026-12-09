import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { AsyncLocalStorage } from 'async_hooks';
import { Observable } from 'rxjs';

/**
 * Who is acting and from where, for code that has no request object: the
 * shared CRUD base writes its audit rows from this, so the ~50 setup screens
 * built on it record the actor without each passing one through.
 */
export interface RequestContext {
  actorId: string | null;
  isSuperAdmin: boolean;
  companyId: string | null;
  ip?: string;
  userAgent?: string;
  requestId?: string;
}

const storage = new AsyncLocalStorage<RequestContext>();

export function currentRequestContext(): RequestContext | undefined {
  return storage.getStore();
}

export function runWithRequestContext<T>(ctx: RequestContext, fn: () => T): T {
  return storage.run(ctx, fn);
}

@Injectable()
export class RequestContextInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== 'http') return next.handle();
    const req = context.switchToHttp().getRequest<{
      user?: {
        sub?: string;
        companyId?: string | null;
        isSuperAdmin?: boolean;
      };
      ip?: string;
      headers: Record<string, string | string[] | undefined>;
    }>();
    const header = (name: string) => {
      const v = req.headers[name];
      return Array.isArray(v) ? v[0] : v;
    };
    const ctx: RequestContext = {
      actorId: req.user?.sub ?? null,
      isSuperAdmin: req.user?.isSuperAdmin === true,
      companyId: req.user?.companyId ?? null,
      ip: req.ip,
      userAgent: header('user-agent'),
      requestId: header('x-request-id'),
    };
    return new Observable((subscriber) =>
      storage.run(ctx, () => next.handle().subscribe(subscriber)),
    );
  }
}
