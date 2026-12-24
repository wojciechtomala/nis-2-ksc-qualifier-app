import { Component, input } from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faCircleExclamation } from '@fortawesome/free-solid-svg-icons';
import { NoticeContainerComponent } from '@shared/ui/components/notice-container/notice-container.component';

@Component({
  host: { '[class.empty]': '!error() && notes().size === 0' },
  imports: [FaIconComponent, NoticeContainerComponent],
  selector: 'app-question-messages-list',
  styleUrl: './question-messages-list.component.scss',
  templateUrl: './question-messages-list.component.html',
})
export class QuestionMessagesListComponent {
  readonly error = input.required<string>();
  readonly notes = input.required<ReadonlySet<string>>();

  protected readonly icon = faCircleExclamation;
}
