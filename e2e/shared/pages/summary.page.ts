import { type Locator, type Page, expect } from '@playwright/test';
import { SummaryItemComponent } from '@shared/components/summary-item.component';

export class SummaryPage {
  readonly backButton: Locator;
  readonly checkButton: Locator;
  readonly error: Locator;
  readonly heading: Locator;

  constructor(private readonly page: Page) {
    const main = page.getByRole('main');
    this.backButton = main.getByRole('button', { name: 'Wstecz' });
    this.checkButton = main.getByRole('button', { name: 'Sprawdź wynik' });
    this.error = main.getByRole('alert');
    this.heading = main.getByRole('heading', { level: 2 });
  }

  item(name: string): SummaryItemComponent {
    return new SummaryItemComponent(this.page, name);
  }

  async waitForOpen(): Promise<void> {
    await expect(this.page).toHaveURL('/summary');
    await expect(this.checkButton).toBeVisible();
  }

  async checkResult(): Promise<void> {
    await this.checkButton.click();
  }
}
