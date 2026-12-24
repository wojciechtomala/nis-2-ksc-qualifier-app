import { Component, computed, input } from '@angular/core';
import { faCircleQuestion } from '@fortawesome/free-solid-svg-icons';
import { QUESTIONS } from '@shared/constants/questions.constants';
import type { QuestionItem } from '@shared/models/question-item.model';
import { DisclosureContainerComponent } from '@shared/ui/components/disclosure-container/disclosure-container.component';
import { LegalBasisListComponent } from '@shared/ui/components/legal-basis-list/legal-basis-list.component';
import { NoticeContainerComponent } from '@shared/ui/components/notice-container/notice-container.component';
import { NbpRateContainerWrapperComponent } from '../nbp-rate-container-wrapper/nbp-rate-container-wrapper.component';
import { QuestionFieldContainerComponent } from '../question-field-container/question-field-container.component';
import { QuestionLabelContainerComponent } from '../question-label-container/question-label-container.component';
import { QuestionMessagesListComponent } from '../question-messages-list/question-messages-list.component';

@Component({
  imports: [
    DisclosureContainerComponent,
    LegalBasisListComponent,
    NbpRateContainerWrapperComponent,
    NoticeContainerComponent,
    QuestionFieldContainerComponent,
    QuestionLabelContainerComponent,
    QuestionMessagesListComponent,
  ],
  selector: 'app-questions-list-item',
  styleUrl: './questions-list-item.component.scss',
  templateUrl: './questions-list-item.component.html',
})
export class QuestionsListItemComponent {
  readonly item = input.required<QuestionItem>();

  protected readonly helpIcon = faCircleQuestion;
  protected readonly question = computed(() => this.item().question);
  protected readonly withEuroRate = computed(() => this.question().id === QUESTIONS.euroRate);
  protected readonly error = computed(() => {
    const field = this.item().field();
    return field.touched() ? (field.errors()[0]?.message ?? '') : '';
  });
  protected readonly notes = computed(() => {
    const { field, warnings } = this.item();
    const corrections = field().disabledReasons();
    return new Set([...corrections.flatMap(({ message }) => message ?? []), ...warnings]);
  });
}
