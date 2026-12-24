import { Component, computed, input } from '@angular/core';
import { FormField, type FieldTree } from '@angular/forms/signals';
import type { QuestionItem } from '@shared/models/question-item.model';
import { ConfirmationFieldComponent } from '@shared/ui/components/confirmation-field/confirmation-field.component';
import { DateFieldComponent } from '@shared/ui/components/date-field/date-field.component';
import { MultipleChoiceFieldComponent } from '@shared/ui/components/multiple-choice-field/multiple-choice-field.component';
import { NumberFieldComponent } from '@shared/ui/components/number-field/number-field.component';
import { SingleChoiceFieldComponent } from '@shared/ui/components/single-choice-field/single-choice-field.component';
import { TextFieldComponent } from '@shared/ui/components/text-field/text-field.component';

@Component({
  imports: [
    ConfirmationFieldComponent,
    DateFieldComponent,
    FormField,
    MultipleChoiceFieldComponent,
    NumberFieldComponent,
    SingleChoiceFieldComponent,
    TextFieldComponent,
  ],
  selector: 'app-question-field-container',
  styleUrl: './question-field-container.component.scss',
  templateUrl: './question-field-container.component.html',
})
export class QuestionFieldContainerComponent {
  readonly item = input.required<QuestionItem>();

  protected readonly question = computed(() => this.item().question);
  protected readonly fields = computed(() => {
    const { field } = this.item();
    return {
      confirmation: field as FieldTree<boolean>,
      date: field as FieldTree<string>,
      multipleChoice: field as FieldTree<string[]>,
      number: field as FieldTree<number | string>,
      singleChoice: field as FieldTree<string>,
      text: field as FieldTree<string>,
    };
  });
}
