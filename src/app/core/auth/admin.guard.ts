import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { SesionAdmin } from './sesion-admin';

/** Solo deja entrar al panel con una sesión vigente. */
export const adminGuard: CanActivateFn = () => {
  const sesion = inject(SesionAdmin);
  return sesion.activa() ? true : inject(Router).createUrlTree(['/admin/login']);
};
