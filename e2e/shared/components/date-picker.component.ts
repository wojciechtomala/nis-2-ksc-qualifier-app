import type { Locator, Page } from '@playwright/test';

export class DatePickerComponent {
  readonly root: Locator;

  constructor(page: Page) {
    this.root = page.locator('mat-datepicker-content');
  }

  day(name: string): Locator {
    return this.root.getByRole('gridcell').getByRole('button', { name });
  }
}
