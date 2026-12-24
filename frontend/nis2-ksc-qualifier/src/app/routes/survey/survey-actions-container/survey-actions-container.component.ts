import { Component, computed, input, output } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faArrowLeft, faArrowRight } from '@fortawesome/free-solid-svg-icons';
import { SheetActionsContainerComponent } from '@shared/ui/components/sheet-actions-container/sheet-actions-container.component';

@Component({
  imports: [FaIconComponent, MatButton, SheetActionsContainerComponent],
  selector: 'app-survey-actions-container',
  templateUrl: './survey-actions-container.component.html',
})
export class SurveyActionsContainerComponent {
  readonly firstPart = input.required<boolean>();
  readonly invalidCount = input.required<number>();
  readonly summaryAvailable = input.required<boolean>();

  readonly back = output();
  readonly openSummary = output();

  protected readonly icons = { back: faArrowLeft, next: faArrowRight };
  protected readonly error = computed(() =>
    this.invalidCount() > 0
      ? `Pytania do uzupełnienia lub poprawienia: ${this.invalidCount()}`
      : '',
  );
}
