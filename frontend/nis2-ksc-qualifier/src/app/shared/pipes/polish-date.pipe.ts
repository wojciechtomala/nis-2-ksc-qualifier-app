import { Pipe, PipeTransform } from '@angular/core';
import { formatDate } from 'nis2-ksc-rules-engine';

@Pipe({ name: 'polishDate' })
export class PolishDatePipe implements PipeTransform {
  transform(date: string): string {
    return formatDate(date);
  }
}
