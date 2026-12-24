import { Component, input } from '@angular/core';
import type { QuestionItem } from '@shared/models/question-item.model';
import { QuestionsListItemComponent } from '../questions-list-item/questions-list-item.component';

@Component({
  imports: [QuestionsListItemComponent],
  selector: 'app-questions-list',
  styleUrl: './questions-list.component.scss',
  templateUrl: './questions-list.component.html',
})
export class QuestionsListComponent {
  readonly items = input.required<readonly QuestionItem[]>();
}
