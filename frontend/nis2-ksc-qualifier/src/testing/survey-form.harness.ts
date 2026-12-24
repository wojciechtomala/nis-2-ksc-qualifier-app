import { ComponentHarness, HarnessLoader, HarnessQuery } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Location } from '@angular/common';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatCheckboxHarness } from '@angular/material/checkbox/testing';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { MatInputHarness } from '@angular/material/input/testing';
import { MatRadioButtonHarness } from '@angular/material/radio/testing';
import { Router } from '@angular/router';
import { assess, type Answer, type Answers, type VisibleQuestion } from 'nis2-ksc-rules-engine';
import { API } from '@shared/constants/api.constants';
import { SurveyNavigationService } from '@shared/services/survey-navigation.service';
import { SurveyStore } from '@shared/store/survey.store';
import { AppComponent } from '../app/app.component';
import { appConfig } from '../app/app.config';
import { TODAY, filledStore } from './examples.utils';

interface Start {
  answers?: Answers;
  today?: string;
  url?: string;
}

interface AssessmentRequest {
  body: { answers: Answers; assessmentDate: string; rulesVersion: string };
  cancelled(): boolean;
  flush(body: object | null, status?: { status: number; statusText: string }): Promise<unknown>;
}

export class SurveyFormHarness {
  readonly http = TestBed.inject(HttpTestingController);
  readonly location = TestBed.inject(Location);
  readonly navigation = TestBed.inject(SurveyNavigationService);
  readonly store = TestBed.inject(SurveyStore);

  private constructor(
    private readonly fixture: ComponentFixture<AppComponent>,
    private readonly loader: HarnessLoader,
  ) {}

  static async open({
    answers = {},
    today = TODAY,
    url = '/',
  }: Start = {}): Promise<SurveyFormHarness> {
    TestBed.configureTestingModule({
      providers: [
        appConfig.providers,
        provideHttpClientTesting(),
        { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
      ],
    });
    filledStore(answers, today);
    const fixture = TestBed.createComponent(AppComponent);
    const form = new SurveyFormHarness(
      fixture,
      TestbedHarnessEnvironment.documentRootLoader(fixture),
    );
    TestBed.inject(Router).setUpLocationChangeListener();
    await form.visit(url);
    return form;
  }

  static async openResult(answers: Answers): Promise<SurveyFormHarness> {
    const form = await SurveyFormHarness.open({ answers, url: '/summary' });
    form.store.report.set(assess(answers, TODAY).report);
    await form.visit('/result');
    return form;
  }

  get element(): HTMLElement {
    return this.fixture.nativeElement;
  }

  get heading(): string {
    return this.text('main h2');
  }

  text(selector: string): string {
    return this.element.querySelector(selector)?.textContent.trim().replace(/\s+/g, ' ') ?? '';
  }

  error(key: string): string {
    return this.text(`[id="${key}-messages"] .question-error`);
  }

  unit(key: string): string {
    const field = this.element.querySelector(`[id="${key}-input"]`)?.closest('mat-form-field');
    return field?.querySelector('[matTextSuffix]')?.textContent.trim() ?? '';
  }

  value(key: string): Answer | undefined {
    const part = this.store.parts().find(({ questions }) => questions.some((q) => q.key === key));
    return part && this.store.form[part.id][key]().value();
  }

  expectAssessment(): AssessmentRequest {
    const call = this.http.expectOne(API.assessment);
    return {
      body: call.request.body,
      cancelled: () => call.cancelled,
      flush: (body, status) => {
        call.flush(body, status);
        return this.stable();
      },
    };
  }

  async stable(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve));
    await this.fixture.whenStable();
  }

  async goBack(): Promise<void> {
    this.location.back();
    await this.stable();
  }

  async visit(url: string): Promise<void> {
    await TestBed.inject(Router).navigateByUrl(url);
    await this.stable();
  }

  async click(text: string | RegExp, ancestor?: string): Promise<void> {
    await (await this.loader.getHarness(MatButtonHarness.with({ ancestor, text }))).click();
  }

  harness<T extends ComponentHarness>(type: HarnessQuery<T>): Promise<T> {
    return this.loader.getHarness(type);
  }

  input(key: string): Promise<MatInputHarness> {
    return this.loader.getHarness(MatInputHarness.with({ selector: `[id="${key}-input"]` }));
  }

  radios(key: string): Promise<MatRadioButtonHarness[]> {
    return this.loader.getAllHarnesses(
      MatRadioButtonHarness.with({ ancestor: `[aria-labelledby="${key}-label"]` }),
    );
  }

  checkboxes(key: string): Promise<MatCheckboxHarness[]> {
    return this.loader.getAllHarnesses(
      MatCheckboxHarness.with({ ancestor: `[aria-labelledby="${key}-label"]` }),
    );
  }

  async type(key: string, text: string): Promise<void> {
    const input = await this.input(key);
    await input.setValue(text);
    await input.blur();
  }

  async answer(key: string, answer: Answer): Promise<void> {
    const question = this.questions().find((visible) => visible.key === key);
    const position = (code: Answer) => question?.options.findIndex((o) => o.code === code) ?? -1;
    if (question?.type === 'singleChoice') {
      await (await this.radios(key))[position(answer)]?.check();
    } else if (question?.type === 'multipleChoice' && Array.isArray(answer)) {
      for (const code of answer) await (await this.checkboxes(key))[position(code)]?.check();
    } else if (question?.type === 'confirmation') {
      await (await this.loader.getHarness(MatCheckboxHarness)).check();
    } else if (question?.type === 'date') {
      await this.type(key, String(answer).split('-').reverse().join('.'));
    } else {
      await this.type(key, String(answer).replace('.', ','));
    }
  }

  async answerPart(answers: Answers): Promise<void> {
    const seen = new Set<string>();
    const next = () => this.questions().find(({ key }) => !seen.has(key));
    for (let question = next(); question; question = next()) {
      seen.add(question.key);
      const answer = answers[question.key];
      if (answer !== undefined) await this.answer(question.key, answer);
    }
  }

  async goTo(place: string, answers: Answers): Promise<void> {
    while (this.navigation.place() !== place) {
      const previous = this.navigation.place();
      await this.answerPart(answers);
      await this.click(/^Dalej/);
      if (this.navigation.place() === previous)
        throw new Error(`Formularz nie wyszedł z części ${previous}`);
    }
  }

  private questions(): VisibleQuestion[] {
    const place = this.navigation.place();
    return this.store.parts().find(({ id }) => id === place)?.questions ?? [];
  }
}
