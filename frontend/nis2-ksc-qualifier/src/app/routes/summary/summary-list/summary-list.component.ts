import { Component, input } from '@angular/core';
import type { SummaryItem } from '@shared/models/summary-item.model';
import { SummaryListItemComponent } from '../summary-list-item/summary-list-item.component';

@Component({
  imports: [SummaryListItemComponent],
  selector: 'app-summary-list',
  styleUrl: './summary-list.component.scss',
  templateUrl: './summary-list.component.html',
})
export class SummaryListComponent {
  readonly items = input.required<readonly SummaryItem[]>();
}
