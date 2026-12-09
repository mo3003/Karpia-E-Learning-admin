import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const adminGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const role = auth.currentUser?.role?.toUpperCase().replace(/^ROLE_/, '');

  return role === 'ADMIN'
    ? true
    : router.createUrlTree(['/admin/login'], {
        queryParams: { returnUrl: state.url },
      });
};
