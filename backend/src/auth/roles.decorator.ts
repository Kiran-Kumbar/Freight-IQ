import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../schemas/user.schema';

// ── @Roles() ─────────────────────────────────────────────────
export const ROLES_KEY = 'roles';

/**
 * Specify which roles are allowed to access a route.
 * @example @Roles(UserRole.ADMIN, UserRole.DISPATCHER)
 */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);

// ── @Public() ────────────────────────────────────────────────
export const IS_PUBLIC_KEY = 'isPublic';

/**
 * Mark a route as publicly accessible (bypasses JwtAuthGuard).
 * @example @Public()
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
