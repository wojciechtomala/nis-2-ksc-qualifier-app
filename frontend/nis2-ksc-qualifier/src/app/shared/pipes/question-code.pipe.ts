import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'questionCode' })
export class QuestionCodePipe implements PipeTransform {
  transform(id: string): string {
    return id.replace(/\..*/, '');
  }
}
