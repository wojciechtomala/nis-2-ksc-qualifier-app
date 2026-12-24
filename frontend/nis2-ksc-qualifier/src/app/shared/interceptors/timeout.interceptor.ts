import { HttpInterceptorFn } from '@angular/common/http';
import { REQUEST_TIMEOUT } from '@shared/constants/api.constants';

export const timeoutInterceptor: HttpInterceptorFn = (request, next) =>
  next(request.clone({ timeout: REQUEST_TIMEOUT }));
