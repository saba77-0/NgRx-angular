import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '../environments/environment';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const write = ['POST', 'PATCH', 'PUT', 'DELETE'].includes(request.method);
  const gorest = request.url.startsWith('https://gorest.co.in/public/v2/');
  if (!write || !gorest) return next(request);

  const token = environment.gorestToken.trim();
  request = request.clone({
    setHeaders: { Authorization: `Bearer ${token}` },
  });
  return next(request);
};
