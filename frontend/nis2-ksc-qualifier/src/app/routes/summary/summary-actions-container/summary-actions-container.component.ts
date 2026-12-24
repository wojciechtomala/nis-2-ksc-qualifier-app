import { Component, computed, input, output } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faArrowLeft, faScaleBalanced, faSpinner } from '@fortawesome/free-solid-svg-icons';
import { SheetActionsContainerComponent } from '@shared/ui/components/sheet-actions-container/sheet-actions-container.component';

@Component({
  imports: [FaIconComponent, MatButton, SheetActionsContainerComponent],
  selector: 'app-summary-actions-container',
  templateUrl: './summary-actions-container.component.html',
})
export class SummaryActionsContainerComponent {
  readonly assessing = input.required<boolean>();
  readonly complete = input.required<boolean>();
  readonly failure = input.required<string>();

  readonly assess = output();
  readonly back = output();

  protected readonly backIcon = faArrowLeft;
  protected readonly assessIcon = computed(() => (this.assessing() ? faSpinner : faScaleBalanced));
}
