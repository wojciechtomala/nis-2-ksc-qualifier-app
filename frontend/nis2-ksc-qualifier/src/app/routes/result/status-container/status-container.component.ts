import { Component, computed, input } from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import type { Report } from 'nis2-ksc-rules-engine';
import { STATUS_ICONS } from '@shared/constants/status-icons.constants';
import { FocusOnOpenDirective } from '@shared/directives/focus-on-open.directive';
import { PolishDatePipe } from '@shared/pipes/polish-date.pipe';

@Component({
  imports: [FaIconComponent, FocusOnOpenDirective, PolishDatePipe],
  selector: 'app-status-container',
  styleUrl: './status-container.component.scss',
  templateUrl: './status-container.component.html',
})
export class StatusContainerComponent {
  readonly companyName = input.required<string>();
  readonly report = input.required<Report>();

  protected readonly icon = computed(() => STATUS_ICONS[this.report().status.code]);
}
