import { Component, input } from '@angular/core';
import { faScaleBalanced } from '@fortawesome/free-solid-svg-icons';
import type { Report } from 'nis2-ksc-rules-engine';
import { DisclosureContainerComponent } from '@shared/ui/components/disclosure-container/disclosure-container.component';
import { LegalBasisListComponent } from '@shared/ui/components/legal-basis-list/legal-basis-list.component';

@Component({
  imports: [DisclosureContainerComponent, LegalBasisListComponent],
  selector: 'app-annotations-list-item',
  styleUrl: './annotations-list-item.component.scss',
  templateUrl: './annotations-list-item.component.html',
})
export class AnnotationsListItemComponent {
  readonly item = input.required<Report['annotations'][number]>();

  protected readonly icon = faScaleBalanced;
}
