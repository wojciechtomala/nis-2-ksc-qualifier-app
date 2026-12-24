import { Component, computed, input, model, viewChildren } from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { MatRadioButton, MatRadioModule } from '@angular/material/radio';
import type { Answer, VisibleQuestion } from 'nis2-ksc-rules-engine';

const SHORT_LABEL = 12;

@Component({
  imports: [MatRadioModule],
  selector: 'app-single-choice-field',
  styleUrl: './single-choice-field.component.scss',
  templateUrl: './single-choice-field.component.html',
})
export class SingleChoiceFieldComponent implements FormValueControl<string> {
  readonly value = model('');
  readonly disabled = input(false);
  readonly invalid = input(false);
  readonly touched = input(false);
  readonly question = input.required<VisibleQuestion>();
  readonly correctedAnswer = input<Answer | null>(null);

  private readonly buttons = viewChildren(MatRadioButton);

  protected readonly selected = computed(() => this.correctedAnswer() ?? this.value());
  protected readonly inOneRow = computed(() =>
    this.question().options.every(({ label }) => label.length <= SHORT_LABEL),
  );

  focus(options?: FocusOptions): void {
    this.buttons()[0]?.focus(options);
  }
}
