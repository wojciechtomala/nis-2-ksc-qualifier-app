import { Component, input } from '@angular/core';

@Component({
  selector: 'app-sheet-actions-container',
  styleUrl: './sheet-actions-container.component.scss',
  templateUrl: './sheet-actions-container.component.html',
})
export class SheetActionsContainerComponent {
  readonly error = input('');
}
