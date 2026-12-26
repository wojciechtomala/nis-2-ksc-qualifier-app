import { type Locator, type Page, expect } from '@playwright/test';
import { NbpRateComponent } from '@shared/components/nbp-rate.component';
import { QuestionComponent } from '@shared/components/question.component';
import type { Answers } from '@shared/models/company.model';

export class SurveyPage {
  readonly nbpRate: NbpRateComponent;
  readonly backButton: Locator;
  readonly content: Locator;
  readonly heading: Locator;
  readonly invalidCount: Locator;
  readonly nextButton: Locator;
  readonly notices: Locator;
  readonly questions: Locator;
  readonly summaryButton: Locator;

  constructor(private readonly page: Page) {
    this.nbpRate = new NbpRateComponent(page);
    this.content = page.getByRole('main');
    this.backButton = this.content.getByRole('button', { name: 'Wstecz' });
    this.heading = this.content.getByRole('heading', { level: 2 });
    this.invalidCount = this.content.getByText('Pytania do uzupełnienia lub poprawienia');
    this.nextButton = this.content.getByRole('button', { name: 'Dalej' });
    this.notices = this.content.getByRole('status');
    this.questions = this.content.locator('app-questions-list-item');
    this.summaryButton = this.content.getByRole('button', { name: 'Wróć do podsumowania' });
  }

  question(key: string): QuestionComponent {
    return new QuestionComponent(this.page, key);
  }

  async open(address = '/'): Promise<void> {
    await this.page.goto(address);
  }

  async waitForPart(part: string): Promise<void> {
    await expect(this.page).toHaveURL(`/survey/${part}`);
  }

  async answer(answers: Answers): Promise<void> {
    for (const [key, answer] of Object.entries(answers)) await this.question(key).answer(answer);
  }

  async next(): Promise<void> {
    await this.nextButton.click();
  }
}
