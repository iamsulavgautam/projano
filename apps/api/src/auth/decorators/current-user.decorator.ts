import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Admin, Client } from '@prisma/client';
import type { AuthenticatedUser } from '../types/authenticated-user';

export type CurrentUserPayload = Admin | Client;

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): CurrentUserPayload => {
    const request = ctx.switchToHttp().getRequest<{ user: AuthenticatedUser }>();
    return request.user;
  },
);
