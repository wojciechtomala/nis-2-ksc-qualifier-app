import { Component, input } from '@angular/core';
import { faCircleInfo } from '@fortawesome/free-solid-svg-icons';
import type { Report } from 'nis2-ksc-rules-engine';
import { SheetSectionContainerComponent } from '@shared/ui/components/sheet-section-container/sheet-section-container.component';
import { AnnotationsListComponent } from '../annotations-list/annotations-list.component';

@Component({
  imports: [AnnotationsListComponent, SheetSectionContainerComponent],
  selector: 'app-annotations-container',
  templateUrl: './annotations-container.component.html',
})
export class AnnotationsContainerComponent {
  readonly annotations = input.required<Report['annotations']>();

  protected readonly icon = faCircleInfo;
}
