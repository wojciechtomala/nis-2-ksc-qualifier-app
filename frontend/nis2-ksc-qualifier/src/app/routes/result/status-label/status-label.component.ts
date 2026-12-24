import { Component, computed, input } from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import type { StatusLabel } from 'nis2-ksc-rules-engine';
import { STATUS_ICONS } from '@shared/constants/status-icons.constants';

@Component({
  imports: [FaIconComponent],
  selector: 'app-status-label',
  styleUrl: './status-label.component.scss',
  templateUrl: './status-label.component.html',
})
export class StatusLabelComponent {
  readonly status = input.required<StatusLabel>();

  protected readonly icon = computed(() => STATUS_ICONS[this.status().code]);
}
