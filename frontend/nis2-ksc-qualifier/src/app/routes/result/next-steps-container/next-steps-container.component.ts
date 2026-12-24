import { Component, input } from '@angular/core';
import { faRoute } from '@fortawesome/free-solid-svg-icons';
import type { Report } from 'nis2-ksc-rules-engine';
import { SheetSectionContainerComponent } from '@shared/ui/components/sheet-section-container/sheet-section-container.component';

@Component({
  imports: [SheetSectionContainerComponent],
  selector: 'app-next-steps-container',
  styleUrl: './next-steps-container.component.scss',
  templateUrl: './next-steps-container.component.html',
})
export class NextStepsContainerComponent {
  readonly nextSteps = input.required<Report['nextSteps']>();

  protected readonly icon = faRoute;
}
