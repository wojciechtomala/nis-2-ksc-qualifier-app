import { Component, input } from '@angular/core';
import type { JustificationItem } from '@shared/models/justification-item.model';
import { Nis2EquivalentPipe } from '@shared/pipes/nis2-equivalent.pipe';
import { RulesListComponent } from '../rules-list/rules-list.component';
import { StatusLabelComponent } from '../status-label/status-label.component';

@Component({
  imports: [Nis2EquivalentPipe, RulesListComponent, StatusLabelComponent],
  selector: 'app-justification-list-item',
  styleUrl: './justification-list-item.component.scss',
  templateUrl: './justification-list-item.component.html',
})
export class JustificationListItemComponent {
  readonly item = input.required<JustificationItem>();
}
