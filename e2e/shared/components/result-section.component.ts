import type { Locator, Page } from '@playwright/test';

export class ResultSectionComponent {
  readonly root: Locator;
  readonly items: Locator;
  readonly legalBasis: Locator;
  readonly links: Locator;
  readonly statuses: Locator;
  readonly titles: Locator;

  constructor(page: Page, name: string) {
    const heading = page.getByRole('heading', { exact: true, level: 3, name });
    this.root = page.locator('app-sheet-section-container').filter({ has: heading });
    this.items = this.root.getByRole('listitem');
    this.legalBasis = this.root.locator('app-legal-basis-list').getByRole('term');
    this.links = this.root.getByRole('link');
    this.statuses = this.root.locator('app-status-label');
    this.titles = this.root.getByRole('heading', { level: 4 });
  }

  async showLegalBasis(): Promise<void> {
    const buttons = this.root.getByRole('button', { name: 'Podstawa prawna' });
    for (const button of await buttons.all()) await button.click();
  }
}
