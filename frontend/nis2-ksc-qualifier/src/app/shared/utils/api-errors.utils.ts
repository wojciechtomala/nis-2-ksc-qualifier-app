import { HttpErrorResponse } from '@angular/common/http';
import { NO_CONNECTION } from '@shared/constants/api.constants';

export function apiErrorMessage(error: unknown): string {
  const body = error instanceof HttpErrorResponse ? error.error : null;
  if (typeof body?.error !== 'string') return NO_CONNECTION;
  const details: { message: string }[] = Array.isArray(body.details) ? body.details : [];
  const reasons = details.map(({ message }) => message).join('. ');
  return reasons ? `${body.error}: ${reasons}` : body.error;
}
