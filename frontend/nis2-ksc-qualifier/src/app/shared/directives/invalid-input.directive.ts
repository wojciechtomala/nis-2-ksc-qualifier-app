import { Directive, effect, inject, input } from '@angular/core';
import { MatInput } from '@angular/material/input';

@Directive({ selector: '[matInput][appInvalid]' })
export class InvalidInputDirective {
  readonly appInvalid = input.required<boolean>();

  constructor() {
    const control = inject(MatInput);
    effect(() => {
      control.errorState = this.appInvalid();
      control.stateChanges.next();
    });
  }
}
