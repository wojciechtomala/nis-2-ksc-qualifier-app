import { Component, input } from '@angular/core';
import type { RuleDescription } from 'nis2-ksc-rules-engine';
import { RulesListItemComponent } from '../rules-list-item/rules-list-item.component';

@Component({
  imports: [RulesListItemComponent],
  selector: 'app-rules-list',
  styleUrl: './rules-list.component.scss',
  templateUrl: './rules-list.component.html',
})
export class RulesListComponent {
  readonly rules = input.required<readonly RuleDescription[]>();
}
