import { MAT_NATIVE_DATE_FORMATS, MatDateFormats } from '@angular/material/core';

export const POLISH_DATE_FORMATS: MatDateFormats = {
  ...MAT_NATIVE_DATE_FORMATS,
  display: {
    ...MAT_NATIVE_DATE_FORMATS.display,
    dateInput: { day: '2-digit', month: '2-digit', year: 'numeric' },
  },
};
