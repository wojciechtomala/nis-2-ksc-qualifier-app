import { Component, output } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faPen, faRotateLeft } from '@fortawesome/free-solid-svg-icons';
import { SheetActionsContainerComponent } from '@shared/ui/components/sheet-actions-container/sheet-actions-container.component';

@Component({
  imports: [FaIconComponent, MatButton, SheetActionsContainerComponent],
  selector: 'app-result-actions-container',
  templateUrl: './result-actions-container.component.html',
})
export class ResultActionsContainerComponent {
  readonly openSummary = output();
  readonly restart = output();

  protected readonly icons = { edit: faPen, restart: faRotateLeft };
}
