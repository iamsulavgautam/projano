import type { Admin, Client } from '@prisma/client';
import type { Role } from '../decorators/roles.decorator';

export type AuthenticatedAdmin = Admin & { role: Extract<Role, 'admin'> };
export type AuthenticatedClient = Client & { role: Extract<Role, 'client'> };
export type AuthenticatedUser = AuthenticatedAdmin | AuthenticatedClient;
