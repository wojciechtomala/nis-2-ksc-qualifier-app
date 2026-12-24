import { Component, input } from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { IconDefinition } from '@fortawesome/free-solid-svg-icons';
import { FocusOnOpenDirective } from '@shared/directives/focus-on-open.directive';

@Component({
  imports: [FaIconComponent, FocusOnOpenDirective],
  selector: 'app-sheet-header-container',
  styleUrl: './sheet-header-container.component.scss',
  templateUrl: './sheet-header-container.component.html',
})
export class SheetHeaderContainerComponent {
  readonly heading = input.required<string>();
  readonly subheading = input<string | null>(null);
  readonly icon = input<IconDefinition>();
  readonly mark = input('');
}
