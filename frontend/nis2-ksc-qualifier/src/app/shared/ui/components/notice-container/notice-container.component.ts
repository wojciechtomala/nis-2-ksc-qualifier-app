import { Component, computed, input } from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import {
  faCircleExclamation,
  faCircleInfo,
  faTriangleExclamation,
} from '@fortawesome/free-solid-svg-icons';

const ICONS = {
  error: faCircleExclamation,
  warning: faTriangleExclamation,
  info: faCircleInfo,
};

@Component({
  imports: [FaIconComponent],
  selector: 'app-notice-container',
  styleUrl: './notice-container.component.scss',
  templateUrl: './notice-container.component.html',
})
export class NoticeContainerComponent {
  readonly kind = input.required<keyof typeof ICONS>();

  protected readonly icon = computed(() => ICONS[this.kind()]);
}
