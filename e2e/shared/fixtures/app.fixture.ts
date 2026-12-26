import { test as base, expect } from '@playwright/test';
import { ConfirmationModalComponent } from '@shared/components/confirmation-modal.component';
import { DatePickerComponent } from '@shared/components/date-picker.component';
import { StepsComponent } from '@shared/components/steps.component';
import { TODAY } from '@shared/constants/app.constants';
import { AssessmentFlow } from '@shared/flows/assessment.flow';
import { AssessmentApiMock } from '@shared/mocks/assessment-api.mock';
import { NbpRateApiMock } from '@shared/mocks/nbp-rate-api.mock';
import { ResultPage } from '@shared/pages/result.page';
import { SummaryPage } from '@shared/pages/summary.page';
import { SurveyPage } from '@shared/pages/survey.page';
import { SwaggerPage } from '@shared/pages/swagger.page';

interface AppFixtures {
  assessmentApi: AssessmentApiMock;
  assessmentFlow: AssessmentFlow;
  confirmationModal: ConfirmationModalComponent;
  datePicker: DatePickerComponent;
  nbpRateApi: NbpRateApiMock;
  pageErrors: string[];
  resultPage: ResultPage;
  steps: StepsComponent;
  summaryPage: SummaryPage;
  surveyPage: SurveyPage;
  swaggerPage: SwaggerPage;
  today: string;
}

const FAILED_REQUEST = /^Failed to load resource/;

export const test = base.extend<AppFixtures>({
  today: [TODAY, { option: true }],

  page: async ({ page, today }, use) => {
    await page.clock.setFixedTime(today);
    await use(page);
  },

  pageErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('console', (message) => {
        if (message.type() === 'error' && !FAILED_REQUEST.test(message.text())) {
          errors.push(message.text());
        }
      });
      await use(errors);
      expect(errors, 'Aplikacja nie zgłasza błędów w konsoli').toEqual([]);
    },
    { auto: true },
  ],

  steps: async ({ page }, use) => use(new StepsComponent(page)),
  confirmationModal: async ({ page }, use) => use(new ConfirmationModalComponent(page)),
  datePicker: async ({ page }, use) => use(new DatePickerComponent(page)),
  surveyPage: async ({ page }, use) => use(new SurveyPage(page)),
  summaryPage: async ({ page }, use) => use(new SummaryPage(page)),
  resultPage: async ({ page }, use) => use(new ResultPage(page)),
  swaggerPage: async ({ page }, use) => use(new SwaggerPage(page)),

  assessmentApi: async ({ page }, use) => use(new AssessmentApiMock(page)),
  nbpRateApi: async ({ page }, use) => use(new NbpRateApiMock(page)),

  assessmentFlow: async ({ resultPage, summaryPage, surveyPage }, use) =>
    use(new AssessmentFlow(surveyPage, summaryPage, resultPage)),
});

export { expect };
