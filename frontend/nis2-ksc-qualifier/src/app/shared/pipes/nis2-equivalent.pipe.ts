import { Pipe, PipeTransform } from '@angular/core';
import type { Nis2Equivalent } from 'nis2-ksc-rules-engine';

const NATIONAL_EXTENSION = 'Rozszerzenie krajowe: polska ustawa idzie dalej niż dyrektywa.';

@Pipe({ name: 'nis2Equivalent' })
export class Nis2EquivalentPipe implements PipeTransform {
  transform({ article, item, note, plus, rule }: Nis2Equivalent): string {
    const provision = article ?? item;
    const reference = provision && `Dyrektywa NIS 2: ${provision}${rule ? ` (${rule})` : ''}.`;
    return [reference, note ?? (plus && NATIONAL_EXTENSION)].filter(Boolean).join(' ');
  }
}
