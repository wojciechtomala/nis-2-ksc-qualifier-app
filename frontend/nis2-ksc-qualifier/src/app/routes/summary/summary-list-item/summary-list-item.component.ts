import { Component, input } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faPen } from '@fortawesome/free-solid-svg-icons';
import type { SummaryItem } from '@shared/models/summary-item.model';
import { AnswerTextPipe } from '@shared/pipes/answer-text.pipe';
import { QuestionCodePipe } from '@shared/pipes/question-code.pipe';
import { NoticeContainerComponent } from '@shared/ui/components/notice-container/notice-container.component';

@Component({
  imports: [
    AnswerTextPipe,
    FaIconComponent,
    MatButton,
    NoticeContainerComponent,
    QuestionCodePipe,
    RouterLink,
  ],
  selector: 'app-summary-list-item',
  styleUrl: './summary-list-item.component.scss',
  templateUrl: './summary-list-item.component.html',
})
export class SummaryListItemComponent {
  readonly item = input.required<SummaryItem>();

  protected readonly editIcon = faPen;
}
