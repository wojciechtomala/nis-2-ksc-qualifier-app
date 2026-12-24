import { HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { apiErrorMessage } from '@shared/utils/api-errors.utils';

export const errorMessageInterceptor: HttpInterceptorFn = (request, next) =>
  next(request).pipe(
    catchError((error: unknown) =>
      throwError(() => new Error(apiErrorMessage(error), { cause: error })),
    ),
  );
