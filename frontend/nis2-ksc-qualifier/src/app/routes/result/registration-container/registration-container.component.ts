import { Component, input } from '@angular/core';
import { faFileSignature } from '@fortawesome/free-solid-svg-icons';
import type { Report } from 'nis2-ksc-rules-engine';
import { SheetSectionContainerComponent } from '@shared/ui/components/sheet-section-container/sheet-section-container.component';

@Component({
  imports: [SheetSectionContainerComponent],
  selector: 'app-registration-container',
  styleUrl: './registration-container.component.scss',
  templateUrl: './registration-container.component.html',
})
export class RegistrationContainerComponent {
  readonly activities = input.required<Report['activitiesForRegistration']>();
  readonly authorities = input.required<Report['authorities']>();

  protected readonly icon = faFileSignature;
}
