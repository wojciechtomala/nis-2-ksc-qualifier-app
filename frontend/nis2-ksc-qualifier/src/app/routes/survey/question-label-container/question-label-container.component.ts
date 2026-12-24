import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import type { VisibleQuestion } from 'nis2-ksc-rules-engine';
import { QuestionCodePipe } from '@shared/pipes/question-code.pipe';

@Component({
  imports: [NgTemplateOutlet, QuestionCodePipe],
  selector: 'app-question-label-container',
  styleUrl: './question-label-container.component.scss',
  templateUrl: './question-label-container.component.html',
})
export class QuestionLabelContainerComponent {
  readonly question = input.required<VisibleQuestion>();

  protected readonly inputId = computed(() => {
    const { key, type } = this.question();
    return ['date', 'number', 'text'].includes(type) ? `${key}-input` : null;
  });
}
