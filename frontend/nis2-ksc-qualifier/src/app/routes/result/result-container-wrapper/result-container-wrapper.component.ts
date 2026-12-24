import { Component, computed, inject } from '@angular/core';
import { FIRST_PART, PATHS } from '@shared/constants/paths.constants';
import { QUESTIONS } from '@shared/constants/questions.constants';
import { ConfirmationService } from '@shared/services/confirmation.service';
import { SurveyNavigationService } from '@shared/services/survey-navigation.service';
import { SurveyStore } from '@shared/store/survey.store';
import { ResultContainerComponent } from '../result-container/result-container.component';

@Component({
  imports: [ResultContainerComponent],
  selector: 'app-result-container-wrapper',
  templateUrl: './result-container-wrapper.component.html',
})
export class ResultContainerWrapperComponent {
  private readonly confirmation = inject(ConfirmationService);
  private readonly navigation = inject(SurveyNavigationService);
  private readonly store = inject(SurveyStore);

  protected readonly report = this.store.report;
  protected readonly companyName = computed(() =>
    String(this.store.state().answers[QUESTIONS.companyName] ?? ''),
  );

  protected openQuestion(key: string): void {
    const part = this.store
      .parts()
      .find(({ questions }) => questions.some((question) => question.key === key));
    if (part) void this.navigation.open(part.id);
  }

  protected openSummary(): void {
    void this.navigation.open(PATHS.summary);
  }

  protected async restart(): Promise<void> {
    const confirmed = await this.confirmation.confirm({
      title: 'Wypełnić formularz od nowa?',
      message: 'Odpowiedzi i wynik zostaną usunięte z tej przeglądarki. Nie da się ich odzyskać.',
      confirmLabel: 'Wypełnij od nowa',
    });
    if (!confirmed) return;
    this.store.clear();
    await this.navigation.open(FIRST_PART);
  }
}
