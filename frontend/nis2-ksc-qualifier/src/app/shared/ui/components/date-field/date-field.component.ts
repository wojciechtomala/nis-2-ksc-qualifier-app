import {
  Component,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  linkedSignal,
  model,
  output,
  viewChild,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { DateAdapter } from '@angular/material/core';
import {
  MatDatepicker,
  MatDatepickerInput,
  MatDatepickerInputEvent,
  MatDatepickerToggle,
  MatDatepickerToggleIcon,
} from '@angular/material/datepicker';
import { MatInputModule } from '@angular/material/input';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faCalendarDays } from '@fortawesome/free-solid-svg-icons';
import { formatDate, type VisibleQuestion } from 'nis2-ksc-rules-engine';
import { InvalidInputDirective } from '@shared/directives/invalid-input.directive';

@Component({
  imports: [
    FaIconComponent,
    InvalidInputDirective,
    MatDatepicker,
    MatDatepickerInput,
    MatDatepickerToggle,
    MatDatepickerToggleIcon,
    MatInputModule,
  ],
  selector: 'app-date-field',
  styleUrl: './date-field.component.scss',
  templateUrl: './date-field.component.html',
})
export class DateFieldComponent implements FormValueControl<string> {
  readonly value = model('');
  readonly touch = output();
  readonly invalid = input(false);
  readonly touched = input(false);
  readonly question = input.required<VisibleQuestion>();

  private readonly adapter = inject<DateAdapter<Date>>(DateAdapter);
  private readonly control = viewChild.required<ElementRef<HTMLInputElement>>('control');
  private typedValue = '';

  protected readonly calendarIcon = faCalendarDays;
  protected readonly date = linkedSignal<string, Date | null>({
    source: this.value,
    computation: (value, previous) =>
      previous && value === this.typedValue ? previous.value : this.adapter.deserialize(value),
  });
  protected readonly earliest = computed(() =>
    this.adapter.deserialize(this.question().dateRange?.from),
  );
  protected readonly latest = computed(() =>
    this.adapter.deserialize(this.question().dateRange?.to),
  );
  protected readonly hint = computed(() => {
    const { from, to } = this.question().dateRange ?? { from: null, to: null };
    return ['dd.mm.rrrr', from && `od ${formatDate(from)}`, to && `do ${formatDate(to)}`]
      .filter(Boolean)
      .join(', ');
  });

  constructor() {
    afterNextRender(() => {
      if (!this.date()) this.control().nativeElement.value = this.value();
    });
  }

  focus(options?: FocusOptions): void {
    this.control().nativeElement.focus(options);
  }

  protected type(text: string): void {
    const date = this.adapter.parse(text, null);
    const valid = date !== null && this.adapter.isValid(date);
    this.typedValue = valid ? this.adapter.toIso8601(date) : text.trim();
    this.value.set(this.typedValue);
  }

  protected pick({ value }: MatDatepickerInputEvent<Date>): void {
    if (value) this.value.set(this.adapter.toIso8601(value));
  }

  protected leave(): void {
    if (this.value() !== '') this.touch.emit();
  }
}
