import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const adminGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const user = auth.currentUser;
  const roles = user?.roles ?? (user?.role ? [user.role] : []);
  const isAdmin = roles.some((role) => role.toUpperCase().replace(/^ROLE_/, '') === 'ADMIN');

  return isAdmin
    ? true
    : router.createUrlTree(['/admin/login'], {
        queryParams: { returnUrl: state.url },
      });
};
