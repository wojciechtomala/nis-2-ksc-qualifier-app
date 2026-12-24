import { Component, computed, input, output } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faDownload, faSpinner } from '@fortawesome/free-solid-svg-icons';

@Component({
  imports: [FaIconComponent, MatButton],
  selector: 'app-nbp-rate-container',
  styleUrl: './nbp-rate-container.component.scss',
  templateUrl: './nbp-rate-container.component.html',
})
export class NbpRateContainerComponent {
  readonly available = input.required<boolean>();
  readonly loading = input.required<boolean>();
  readonly message = input.required<string>();

  readonly load = output();

  protected readonly icon = computed(() => (this.loading() ? faSpinner : faDownload));
}
