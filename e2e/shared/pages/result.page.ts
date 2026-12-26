import { type Locator, type Page, expect } from '@playwright/test';
import { ResultSectionComponent } from '@shared/components/result-section.component';

export class ResultPage {
  readonly annotations: ResultSectionComponent;
  readonly deadlines: ResultSectionComponent;
  readonly justification: ResultSectionComponent;
  readonly nextSteps: ResultSectionComponent;
  readonly obligations: ResultSectionComponent;
  readonly registration: ResultSectionComponent;
  readonly size: ResultSectionComponent;
  readonly sources: ResultSectionComponent;
  readonly undetermined: ResultSectionComponent;

  readonly categories: Locator;
  readonly changeAnswerButton: Locator;
  readonly changeButton: Locator;
  readonly deadlineDates: Locator;
  readonly deadlineNames: Locator;
  readonly header: Locator;
  readonly restartButton: Locator;
  readonly status: Locator;
  readonly variants: Locator;

  constructor(private readonly page: Page) {
    const main = page.getByRole('main');
    this.annotations = new ResultSectionComponent(page, 'Na co zwrócić uwagę');
    this.deadlines = new ResultSectionComponent(page, 'Terminy');
    this.justification = new ResultSectionComponent(page, 'Uzasadnienie');
    this.nextSteps = new ResultSectionComponent(page, 'Co dalej');
    this.obligations = new ResultSectionComponent(page, 'Obowiązki');
    this.registration = new ResultSectionComponent(page, 'Dane do wniosku o wpis');
    this.size = new ResultSectionComponent(page, 'Wielkość podmiotu');
    this.sources = new ResultSectionComponent(page, 'Źródła');
    this.undetermined = new ResultSectionComponent(page, 'Co trzeba ustalić');

    const deadlinesList = this.deadlines.root.locator('dl').first();
    this.categories = this.size.root.getByRole('strong');
    this.changeAnswerButton = this.undetermined.root.getByRole('button', {
      name: 'Zmień odpowiedź',
    });
    this.changeButton = main.getByRole('button', { exact: true, name: 'Zmień odpowiedzi' });
    this.deadlineDates = deadlinesList.getByRole('definition');
    this.deadlineNames = deadlinesList.getByRole('term');
    this.header = main.locator('app-status-container');
    this.restartButton = main.getByRole('button', { name: 'Wypełnij od nowa' });
    this.status = this.header.getByRole('heading', { level: 2 });
    this.variants = this.undetermined.root.locator('tbody').getByRole('row');
  }

  obligationsTab(name: string): Locator {
    return this.obligations.root.getByRole('tab', { name });
  }

  async waitForOpen(): Promise<void> {
    await expect(this.page).toHaveURL('/result');
    await expect(this.status).toBeVisible();
  }
}
