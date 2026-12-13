import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  constructor(private router: Router) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {

    const tokenGuardado = (localStorage.getItem('token') || '').trim();

    const token =
      tokenGuardado &&
      tokenGuardado !== 'null' &&
      tokenGuardado !== 'undefined'
        ? tokenGuardado
        : '';

    if (!token && tokenGuardado) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }

    const peticion = token
      ? req.clone({
          setHeaders: {
            Authorization: `Bearer ${token}`
          }
        })
      : req;

    return next.handle(peticion).pipe(
      catchError((error) => {

        // 401: token vencido, inválido o de otro ambiente.
        // 422: token corrupto o firmado con otro secreto (backend antiguo).
        // En ambos casos se limpia la sesión y se vuelve al login.
        if (
          (error?.status === 401 || error?.status === 422) &&
          !req.url.includes('/api/auth/login') &&
          !req.url.includes('/api/auth/register')
        ) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          this.router.navigate(['/login']);
        }

        return throwError(() => error);
      })
    );
  }
}
