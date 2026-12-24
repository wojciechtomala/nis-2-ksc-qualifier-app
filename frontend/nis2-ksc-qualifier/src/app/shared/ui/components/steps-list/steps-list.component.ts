import { Component, input } from '@angular/core';
import type { Step } from '@shared/models/step.model';
import { StepsListItemComponent } from '@shared/ui/components/steps-list-item/steps-list-item.component';

@Component({
  imports: [StepsListItemComponent],
  selector: 'app-steps-list',
  styleUrl: './steps-list.component.scss',
  templateUrl: './steps-list.component.html',
})
export class StepsListComponent {
  readonly steps = input.required<readonly Step[]>();
}
