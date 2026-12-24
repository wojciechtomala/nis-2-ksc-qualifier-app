import { Component, input } from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faArrowUpRightFromSquare } from '@fortawesome/free-solid-svg-icons';

@Component({
  imports: [FaIconComponent],
  selector: 'app-external-link',
  styleUrl: './external-link.component.scss',
  templateUrl: './external-link.component.html',
})
export class ExternalLinkComponent {
  readonly href = input.required<string>();

  protected readonly icon = faArrowUpRightFromSquare;
}
