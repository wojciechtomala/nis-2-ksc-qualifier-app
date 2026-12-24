import { Component, input } from '@angular/core';
import type { JustificationItem } from '@shared/models/justification-item.model';
import { JustificationListItemComponent } from '../justification-list-item/justification-list-item.component';

@Component({
  imports: [JustificationListItemComponent],
  selector: 'app-justification-list',
  styleUrl: './justification-list.component.scss',
  templateUrl: './justification-list.component.html',
})
export class JustificationListComponent {
  readonly items = input.required<readonly JustificationItem[]>();
}
