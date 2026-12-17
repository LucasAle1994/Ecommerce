import { createParamDecorator, ExecutionContext } from '@nestjs/common';
export interface AuthenticatedUser { userId: string; tenantId: string; role: string; }
export const CurrentUser = createParamDecorator((_data: unknown, context: ExecutionContext): AuthenticatedUser => context.switchToHttp().getRequest().user);
