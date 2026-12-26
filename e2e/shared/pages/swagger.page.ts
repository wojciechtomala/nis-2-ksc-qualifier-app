import { type Locator, type Page, expect } from '@playwright/test';

export class SwaggerPage {
  readonly assessmentButton: Locator;
  readonly companies: Locator;
  readonly executeButton: Locator;
  readonly heading: Locator;
  readonly responseBody: Locator;
  readonly responseStatus: Locator;

  constructor(private readonly page: Page) {
    const assessment = page.locator('#operations-Ocena-assess');
    const response = assessment.locator('.live-responses-table');
    this.assessmentButton = assessment.getByRole('button', { name: /^POST/ });
    this.companies = assessment.locator('.opblock-section-request-body .examples-select-element');
    this.executeButton = assessment.getByRole('button', { name: 'Execute' });
    this.heading = page.getByRole('heading', { name: 'API kwalifikatora NIS2/KSC' });
    this.responseBody = response.locator('.highlight-code');
    this.responseStatus = response.locator('tbody .response-col_status');
  }

  async open(now: string): Promise<void> {
    await this.page.clock.setSystemTime(now);
    await this.page.goto('/api/docs/');
    await expect(this.heading).toBeVisible();
  }
}
