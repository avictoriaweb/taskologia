import { HttpContextToken, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthStore } from './auth-store';

export const SKIP_AUTH = new HttpContextToken<boolean>(()=>false);

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if(req.context.get(SKIP_AUTH)){
    return next(req);
  }

  const authStore = inject(AuthStore);
  const token = authStore.accessToken();
  if (!token) {
    return next(req);
  }
  const authReq = req.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`,
    },
  });
  return next(authReq);
};
