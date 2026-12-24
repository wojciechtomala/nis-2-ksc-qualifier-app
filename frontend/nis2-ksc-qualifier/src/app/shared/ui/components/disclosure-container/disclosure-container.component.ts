import { Component, input, model } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { IconDefinition, faChevronDown, faChevronUp } from '@fortawesome/free-solid-svg-icons';

let count = 0;

@Component({
  imports: [FaIconComponent, MatButton],
  selector: 'app-disclosure-container',
  styleUrl: './disclosure-container.component.scss',
  templateUrl: './disclosure-container.component.html',
})
export class DisclosureContainerComponent {
  readonly icon = input.required<IconDefinition>();
  readonly label = input.required<string>();
  readonly open = model(false);

  protected readonly contentId = `disclosure-${count++}`;
  protected readonly icons = { down: faChevronDown, up: faChevronUp };
}
