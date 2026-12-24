import { Component, computed, input } from '@angular/core';
import { MatProgressBar } from '@angular/material/progress-bar';
import type { SurveyState } from 'nis2-ksc-rules-engine';
import type { Step } from '@shared/models/step.model';
import { StepsListComponent } from '@shared/ui/components/steps-list/steps-list.component';

@Component({
  imports: [MatProgressBar, StepsListComponent],
  selector: 'app-steps-container',
  styleUrl: './steps-container.component.scss',
  templateUrl: './steps-container.component.html',
})
export class StepsContainerComponent {
  readonly dontKnow = input.required<SurveyState['dontKnow']>();
  readonly steps = input.required<readonly Step[]>();

  private readonly position = computed(() =>
    this.steps().findIndex(({ state }) => state === 'current'),
  );

  protected readonly currentName = computed(() => this.steps()[this.position()]?.name ?? '');
  protected readonly progress = computed(() =>
    Math.round((Math.max(this.position(), 0) / (this.steps().length - 1)) * 100),
  );
}
