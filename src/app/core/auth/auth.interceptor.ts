import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

import { API_BASE } from '../api/api.config';
import { SesionAdmin } from './sesion-admin';

/** Agrega el token a las rutas /admin y, si la API responde 401, cierra la sesión y vuelve al login. */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(`${API_BASE}/admin`)) return next(req);

  const sesion = inject(SesionAdmin);
  const router = inject(Router);
  const token = sesion.token();
  const peticion = token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  return next(peticion).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401) {
        sesion.cerrar();
        void router.navigate(['/admin/login']);
      }
      return throwError(() => error);
    }),
  );
};
