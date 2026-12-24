import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import type { Step } from '@shared/models/step.model';

@Component({
  imports: [FaIconComponent, RouterLink],
  selector: 'app-steps-list-item',
  styleUrl: './steps-list-item.component.scss',
  templateUrl: './steps-list-item.component.html',
})
export class StepsListItemComponent {
  readonly step = input.required<Step>();
}
