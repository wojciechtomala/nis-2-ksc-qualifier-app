import type { Locator, Page } from '@playwright/test';

export class NbpRateComponent {
  readonly button: Locator;
  readonly message: Locator;

  constructor(page: Page) {
    const root = page.locator('app-nbp-rate-container-wrapper');
    this.button = root.getByRole('button', { name: 'Pobierz kurs z NBP' });
    this.message = root.locator('[aria-live="polite"]');
  }
}
