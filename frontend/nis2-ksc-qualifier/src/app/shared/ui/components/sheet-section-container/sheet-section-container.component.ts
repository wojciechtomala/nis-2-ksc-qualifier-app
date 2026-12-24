import { Component, input } from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { IconDefinition } from '@fortawesome/free-solid-svg-icons';

@Component({
  imports: [FaIconComponent],
  selector: 'app-sheet-section-container',
  styleUrl: './sheet-section-container.component.scss',
  templateUrl: './sheet-section-container.component.html',
})
export class SheetSectionContainerComponent {
  readonly heading = input.required<string>();
  readonly icon = input.required<IconDefinition>();
}
