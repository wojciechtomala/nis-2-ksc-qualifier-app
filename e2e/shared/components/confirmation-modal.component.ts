import type { Locator, Page } from '@playwright/test';

export class ConfirmationModalComponent {
  readonly root: Locator;
  readonly cancelButton: Locator;
  readonly confirmButton: Locator;

  constructor(page: Page) {
    this.root = page.getByRole('dialog', { name: 'Wypełnić formularz od nowa?' });
    this.cancelButton = this.root.getByRole('button', { name: 'Anuluj' });
    this.confirmButton = this.root.getByRole('button', { name: 'Wypełnij od nowa' });
  }
}
