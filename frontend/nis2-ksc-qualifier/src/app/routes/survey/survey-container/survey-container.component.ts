import { Component, computed, input, output } from '@angular/core';
import { FormRoot, type FieldTree, type ValidationError } from '@angular/forms/signals';
import type { Answer } from 'nis2-ksc-rules-engine';
import { FIRST_PART } from '@shared/constants/paths.constants';
import type { QuestionItem } from '@shared/models/question-item.model';
import type { SurveyPart } from '@shared/models/survey-part.model';
import { NoticeContainerComponent } from '@shared/ui/components/notice-container/notice-container.component';
import { SheetHeaderContainerComponent } from '@shared/ui/components/sheet-header-container/sheet-header-container.component';
import { QuestionsListComponent } from '../questions-list/questions-list.component';
import { SurveyActionsContainerComponent } from '../survey-actions-container/survey-actions-container.component';

@Component({
  imports: [
    FormRoot,
    NoticeContainerComponent,
    QuestionsListComponent,
    SheetHeaderContainerComponent,
    SurveyActionsContainerComponent,
  ],
  selector: 'app-survey-container',
  styleUrl: './survey-container.component.scss',
  templateUrl: './survey-container.component.html',
})
export class SurveyContainerComponent {
  readonly corrections = input.required<readonly string[]>();
  readonly form = input.required<FieldTree<Record<string, Answer>>>();
  readonly generalErrors = input.required<readonly ValidationError[]>();
  readonly items = input.required<readonly QuestionItem[]>();
  readonly part = input.required<SurveyPart>();
  readonly summaryAvailable = input.required<boolean>();

  readonly back = output();
  readonly next = output();
  readonly openSummary = output();

  protected readonly firstPart = computed(() => this.part().id === FIRST_PART);
  protected readonly invalidCount = computed(
    () => this.items().filter(({ field }) => field().touched() && field().invalid()).length,
  );
}
