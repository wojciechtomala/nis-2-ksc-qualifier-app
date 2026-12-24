import { Directive, ElementRef, afterRenderEffect, inject, input, untracked } from '@angular/core';
import { Router } from '@angular/router';

@Directive({
  host: { tabindex: '-1' },
  selector: '[appFocusOnOpen]',
})
export class FocusOnOpenDirective {
  readonly appFocusOnOpen = input.required<string>();

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const router = inject(Router);
    afterRenderEffect(() => {
      this.appFocusOnOpen();
      const navigation = untracked(router.lastSuccessfulNavigation);
      if (navigation?.previousNavigation) element.focus({ preventScroll: true });
    });
  }
}
