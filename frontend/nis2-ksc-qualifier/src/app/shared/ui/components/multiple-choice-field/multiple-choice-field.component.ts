import { Component, computed, input, model, viewChildren } from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { MatCheckbox } from '@angular/material/checkbox';
import type { VisibleOption, VisibleQuestion } from 'nis2-ksc-rules-engine';

interface OptionGroup {
  name: string | null;
  options: VisibleOption[];
}

@Component({
  imports: [MatCheckbox],
  selector: 'app-multiple-choice-field',
  styleUrl: './multiple-choice-field.component.scss',
  templateUrl: './multiple-choice-field.component.html',
})
export class MultipleChoiceFieldComponent implements FormValueControl<string[]> {
  readonly value = model<string[]>([]);
  readonly question = input.required<VisibleQuestion>();

  private readonly checkboxes = viewChildren(MatCheckbox);

  protected readonly groups = computed(() => {
    const groups: OptionGroup[] = [];
    for (const option of this.question().options) {
      const name = option.group ?? null;
      const last = groups.at(-1);
      if (last?.name === name) last.options.push(option);
      else groups.push({ name, options: [option] });
    }
    return groups;
  });

  focus(): void {
    this.checkboxes()[0]?.focus();
  }

  protected toggle(option: VisibleOption, checked: boolean): void {
    const kept = this.question().options.filter(({ code, exclusive }) =>
      code === option.code
        ? checked
        : this.value().includes(code) && !(checked && (exclusive || option.exclusive)),
    );
    this.value.set(kept.map(({ code }) => code));
  }
}
