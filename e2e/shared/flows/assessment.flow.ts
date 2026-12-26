import { test } from '@playwright/test';
import type { Answers, Company } from '@shared/models/company.model';
import type { ResultPage } from '@shared/pages/result.page';
import type { SummaryPage } from '@shared/pages/summary.page';
import type { SurveyPage } from '@shared/pages/survey.page';

type PartCheck = (part: string) => Promise<void>;

export class AssessmentFlow {
  constructor(
    private readonly surveyPage: SurveyPage,
    private readonly summaryPage: SummaryPage,
    private readonly resultPage: ResultPage,
  ) {}

  async openPart(part: string, { parts }: Company): Promise<void> {
    const previousParts = Object.entries(parts).slice(0, Object.keys(parts).indexOf(part));

    await this.surveyPage.open();
    for (const [previous, answers] of previousParts) await this.completePart(previous, answers);
    await this.surveyPage.waitForPart(part);
  }

  async openSummary({ parts }: Company, checkPart?: PartCheck): Promise<void> {
    await this.surveyPage.open();
    for (const [part, answers] of Object.entries(parts)) {
      await this.completePart(part, answers, checkPart);
    }
    await this.summaryPage.waitForOpen();
  }

  async openResult(company: Company): Promise<void> {
    await this.openSummary(company);
    await test.step('Sprawdzenie wyniku', async () => {
      await this.summaryPage.checkResult();
      await this.resultPage.waitForOpen();
    });
  }

  private async completePart(part: string, answers: Answers, checkPart?: PartCheck): Promise<void> {
    await test.step(`Wypełnienie części ${part}`, async () => {
      await this.surveyPage.waitForPart(part);
      await this.surveyPage.answer(answers);
      await checkPart?.(part);
      await this.surveyPage.next();
    });
  }
}
