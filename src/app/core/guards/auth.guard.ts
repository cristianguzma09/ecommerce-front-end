import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Role } from '../models';
import { AuthService } from '../services/auth.service';

/** Permite el acceso solo a usuarios autenticados. */
export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.isAuthenticated() ? true : inject(Router).createUrlTree(['/login']);
};

/** Evita que un usuario autenticado vuelva a ver login/registro. */
export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.isAuthenticated() ? inject(Router).createUrlTree(['/products']) : true;
};

/** Permite el acceso solo si el usuario tiene el rol indicado en route.data.role. */
export const roleGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const role = route.data['role'] as Role | undefined;
  if (!auth.isAuthenticated()) {
    return inject(Router).createUrlTree(['/login']);
  }
  return !role || auth.hasRole(role) ? true : inject(Router).createUrlTree(['/products']);
};
