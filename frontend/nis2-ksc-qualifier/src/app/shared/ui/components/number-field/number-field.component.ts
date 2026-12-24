import { Component, input, model, output, viewChild } from '@angular/core';
import { transformedValue, type FormValueControl } from '@angular/forms/signals';
import { MatInput, MatInputModule } from '@angular/material/input';
import type { VisibleQuestion } from 'nis2-ksc-rules-engine';
import { InvalidInputDirective } from '@shared/directives/invalid-input.directive';
import { formatNumber, parseNumber } from '@shared/utils/numbers.utils';

function asText(value: number | string): string {
  return typeof value === 'number' ? formatNumber(value) : value;
}

@Component({
  imports: [InvalidInputDirective, MatInputModule],
  selector: 'app-number-field',
  styleUrl: './number-field.component.scss',
  templateUrl: './number-field.component.html',
})
export class NumberFieldComponent implements FormValueControl<number | string> {
  readonly value = model<number | string>('');
  readonly touch = output();
  readonly invalid = input(false);
  readonly touched = input(false);
  readonly question = input.required<VisibleQuestion>();
  readonly unit = input('');

  private readonly control = viewChild.required(MatInput);

  protected readonly text = transformedValue(this.value, {
    parse: (text: string) => ({ value: parseNumber(text) }),
    format: asText,
  });

  focus(options?: FocusOptions): void {
    this.control().focus(options);
  }

  protected leave(): void {
    this.text.set(asText(this.value()));
    if (this.value() !== '') this.touch.emit();
  }
}
