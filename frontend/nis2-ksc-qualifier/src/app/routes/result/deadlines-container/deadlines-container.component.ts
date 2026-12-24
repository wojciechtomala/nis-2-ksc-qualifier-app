import { Component, computed, input } from '@angular/core';
import { faCalendarDays, faScaleBalanced } from '@fortawesome/free-solid-svg-icons';
import type { Report } from 'nis2-ksc-rules-engine';
import { DisclosureContainerComponent } from '@shared/ui/components/disclosure-container/disclosure-container.component';
import { LegalBasisListComponent } from '@shared/ui/components/legal-basis-list/legal-basis-list.component';
import { SheetSectionContainerComponent } from '@shared/ui/components/sheet-section-container/sheet-section-container.component';

@Component({
  imports: [DisclosureContainerComponent, LegalBasisListComponent, SheetSectionContainerComponent],
  selector: 'app-deadlines-container',
  styleUrl: './deadlines-container.component.scss',
  templateUrl: './deadlines-container.component.html',
})
export class DeadlinesContainerComponent {
  readonly deadlines = input.required<NonNullable<Report['deadlines']>>();

  protected readonly icons = { basis: faScaleBalanced, section: faCalendarDays };
  protected readonly provisions = computed(() => {
    const { penalties, registration, variant } = this.deadlines();
    return [registration, variant, penalties].flatMap(({ provisions }) => provisions);
  });
}
