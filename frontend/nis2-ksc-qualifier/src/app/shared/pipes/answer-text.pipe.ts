import { Pipe, PipeTransform } from '@angular/core';
import { formatDate, type Answer, type VisibleQuestion } from 'nis2-ksc-rules-engine';
import { formatNumber } from '@shared/utils/numbers.utils';

@Pipe({ name: 'answerText' })
export class AnswerTextPipe implements PipeTransform {
  transform(answer: Answer | undefined, question: VisibleQuestion, unit: string): string[] {
    if (answer === undefined) return ['Nie podano'];
    if (question.type === 'confirmation') return ['Potwierdzono'];
    if (question.type === 'date') return [formatDate(String(answer))];
    if (typeof answer === 'number') return [`${formatNumber(answer)} ${unit}`.trim()];
    const codes = Array.isArray(answer) ? answer : [answer];
    return codes.map(
      (code) => question.options.find((option) => option.code === code)?.label ?? String(code),
    );
  }
}
