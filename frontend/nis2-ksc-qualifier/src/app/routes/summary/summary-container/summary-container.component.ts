import { Component, input, output } from '@angular/core';
import type { ValidationError } from '@angular/forms/signals';
import { faListCheck } from '@fortawesome/free-solid-svg-icons';
import type { SummaryItem } from '@shared/models/summary-item.model';
import { NoticeContainerComponent } from '@shared/ui/components/notice-container/notice-container.component';
import { SheetHeaderContainerComponent } from '@shared/ui/components/sheet-header-container/sheet-header-container.component';
import { SummaryActionsContainerComponent } from '../summary-actions-container/summary-actions-container.component';
import { SummaryListComponent } from '../summary-list/summary-list.component';

@Component({
  imports: [
    NoticeContainerComponent,
    SheetHeaderContainerComponent,
    SummaryActionsContainerComponent,
    SummaryListComponent,
  ],
  selector: 'app-summary-container',
  styleUrl: './summary-container.component.scss',
  templateUrl: './summary-container.component.html',
})
export class SummaryContainerComponent {
  readonly assessing = input.required<boolean>();
  readonly complete = input.required<boolean>();
  readonly failure = input.required<string>();
  readonly generalErrors = input.required<readonly ValidationError[]>();
  readonly items = input.required<readonly SummaryItem[]>();

  readonly assess = output();
  readonly back = output();

  protected readonly icon = faListCheck;
}
