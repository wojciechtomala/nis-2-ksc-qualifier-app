import { Component, input } from '@angular/core';
import { faScaleBalanced } from '@fortawesome/free-solid-svg-icons';
import type { Report } from 'nis2-ksc-rules-engine';
import { PolishDatePipe } from '@shared/pipes/polish-date.pipe';
import { DisclosureContainerComponent } from '@shared/ui/components/disclosure-container/disclosure-container.component';
import { LegalBasisListComponent } from '@shared/ui/components/legal-basis-list/legal-basis-list.component';

@Component({
  imports: [DisclosureContainerComponent, LegalBasisListComponent, PolishDatePipe],
  selector: 'app-obligations-list-item',
  styleUrl: './obligations-list-item.component.scss',
  templateUrl: './obligations-list-item.component.html',
})
export class ObligationsListItemComponent {
  readonly item = input.required<Report['obligations']['management'][number]>();

  protected readonly icon = faScaleBalanced;
}
