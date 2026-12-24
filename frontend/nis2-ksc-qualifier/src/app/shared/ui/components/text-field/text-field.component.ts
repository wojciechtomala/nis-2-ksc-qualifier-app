import { Component, computed, input, model, output, viewChild } from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { MatInput, MatInputModule } from '@angular/material/input';
import type { VisibleQuestion } from 'nis2-ksc-rules-engine';
import { InvalidInputDirective } from '@shared/directives/invalid-input.directive';

const SINGLE_LINE = 200;

@Component({
  imports: [InvalidInputDirective, MatInputModule],
  selector: 'app-text-field',
  styleUrl: './text-field.component.scss',
  templateUrl: './text-field.component.html',
})
export class TextFieldComponent implements FormValueControl<string> {
  readonly value = model('');
  readonly touch = output();
  readonly invalid = input(false);
  readonly touched = input(false);
  readonly question = input.required<VisibleQuestion>();

  private readonly control = viewChild.required(MatInput);

  protected readonly multiline = computed(() => (this.question().maxLength ?? 0) > SINGLE_LINE);

  focus(options?: FocusOptions): void {
    this.control().focus(options);
  }
}
