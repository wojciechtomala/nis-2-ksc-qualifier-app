import type { Locator, Page } from '@playwright/test';

export class SummaryItemComponent {
  readonly answers: Locator;
  readonly changeButton: Locator;
  readonly questions: Locator;

  constructor(page: Page, name: string) {
    this.changeButton = page.getByRole('button', {
      exact: true,
      name: `Zmień odpowiedzi: ${name}`,
    });
    const root = page.locator('app-summary-list-item').filter({ has: this.changeButton });
    this.answers = root.getByRole('definition');
    this.questions = root.getByRole('term');
  }
}
