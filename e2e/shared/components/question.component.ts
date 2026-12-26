import type { Locator, Page } from '@playwright/test';
import type { Answer } from '@shared/models/company.model';

export class QuestionComponent {
  readonly root: Locator;
  readonly calendarButton: Locator;
  readonly helpButton: Locator;
  readonly input: Locator;
  readonly legalBasis: Locator;
  readonly messages: Locator;
  readonly options: Locator;

  constructor(page: Page, key: string) {
    this.messages = page.locator(`[id="${key}-messages"]`);
    this.root = page.locator('app-questions-list-item').filter({ has: this.messages });
    this.calendarButton = this.root.getByRole('button', { name: 'Otwórz kalendarz' });
    this.helpButton = this.root.getByRole('button', { name: 'Dlaczego pytamy?' });
    this.input = this.root.getByRole('textbox');
    this.legalBasis = this.root.locator('app-legal-basis-list');
    this.options = this.root.getByRole('radio').or(this.root.getByRole('checkbox'));
  }

  option(name: string): Locator {
    return this.root
      .getByRole('radio', { exact: true, name })
      .or(this.root.getByRole('checkbox', { exact: true, name }));
  }

  async answer(answer: Answer): Promise<void> {
    await this.root.waitFor();
    if (answer === true) {
      await this.root.getByRole('checkbox').check();
    } else if (typeof answer !== 'string') {
      for (const name of answer) await this.option(name).check();
    } else if (await this.input.isVisible()) {
      await this.input.fill(answer);
    } else {
      await this.option(answer).check();
    }
  }
}
