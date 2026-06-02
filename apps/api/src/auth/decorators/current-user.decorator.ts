import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Admin, Client } from '@prisma/client';

export type CurrentUserPayload = Admin | Client;

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): CurrentUserPayload => {
    const request = ctx.switchToHttp().getRequest<{ user: CurrentUserPayload }>();
    return request.user;
  },
);
