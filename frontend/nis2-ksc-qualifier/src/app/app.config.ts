import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE } from '@angular/material/core';
import { MatDatepickerIntl } from '@angular/material/datepicker';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';
import {
  PreloadAllModules,
  TitleStrategy,
  provideRouter,
  withComponentInputBinding,
  withInMemoryScrolling,
  withPreloading,
} from '@angular/router';
import { POLISH_DATE_FORMATS } from '@shared/constants/date-formats.constants';
import { errorMessageInterceptor } from '@shared/interceptors/error-message.interceptor';
import { timeoutInterceptor } from '@shared/interceptors/timeout.interceptor';
import { PageTitleService } from '@shared/services/page-title.service';
import { PolishDateAdapterService } from '@shared/services/polish-date-adapter.service';
import { PolishDatepickerService } from '@shared/services/polish-datepicker.service';
import { routes } from './routes/app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withInterceptors([errorMessageInterceptor, timeoutInterceptor])),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withInMemoryScrolling({ scrollPositionRestoration: 'top' }),
      withPreloading(PreloadAllModules),
    ),
    { provide: TitleStrategy, useClass: PageTitleService },
    { provide: DateAdapter, useClass: PolishDateAdapterService },
    { provide: MAT_DATE_FORMATS, useValue: POLISH_DATE_FORMATS },
    { provide: MAT_DATE_LOCALE, useValue: 'pl-PL' },
    { provide: MatDatepickerIntl, useClass: PolishDatepickerService },
    {
      provide: MAT_FORM_FIELD_DEFAULT_OPTIONS,
      useValue: { appearance: 'outline', subscriptSizing: 'dynamic' },
    },
  ],
};
