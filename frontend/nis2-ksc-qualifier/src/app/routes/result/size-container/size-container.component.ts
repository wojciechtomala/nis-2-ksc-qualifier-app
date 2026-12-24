import { Component, input } from '@angular/core';
import { faBuilding } from '@fortawesome/free-solid-svg-icons';
import type { Report } from 'nis2-ksc-rules-engine';
import { SheetSectionContainerComponent } from '@shared/ui/components/sheet-section-container/sheet-section-container.component';

@Component({
  imports: [SheetSectionContainerComponent],
  selector: 'app-size-container',
  templateUrl: './size-container.component.html',
})
export class SizeContainerComponent {
  readonly size = input.required<NonNullable<Report['size']>>();

  protected readonly icon = faBuilding;
}
