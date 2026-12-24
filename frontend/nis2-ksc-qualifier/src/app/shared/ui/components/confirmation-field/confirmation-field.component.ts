import { Component, input, model, viewChild } from '@angular/core';
import type { FormCheckboxControl } from '@angular/forms/signals';
import { MatCheckbox } from '@angular/material/checkbox';
import type { VisibleQuestion } from 'nis2-ksc-rules-engine';

@Component({
  imports: [MatCheckbox],
  selector: 'app-confirmation-field',
  templateUrl: './confirmation-field.component.html',
})
export class ConfirmationFieldComponent implements FormCheckboxControl {
  readonly checked = model(false);
  readonly question = input.required<VisibleQuestion>();

  private readonly checkbox = viewChild.required(MatCheckbox);

  focus(): void {
    this.checkbox().focus();
  }
}
