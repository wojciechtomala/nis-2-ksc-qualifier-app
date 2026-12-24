import { Component, computed, input } from '@angular/core';
import { MatTabsModule } from '@angular/material/tabs';
import { faListCheck } from '@fortawesome/free-solid-svg-icons';
import type { Report } from 'nis2-ksc-rules-engine';
import { SheetSectionContainerComponent } from '@shared/ui/components/sheet-section-container/sheet-section-container.component';
import { ObligationsListComponent } from '../obligations-list/obligations-list.component';

@Component({
  imports: [MatTabsModule, ObligationsListComponent, SheetSectionContainerComponent],
  selector: 'app-obligations-container',
  templateUrl: './obligations-container.component.html',
})
export class ObligationsContainerComponent {
  readonly obligations = input.required<Report['obligations']>();

  protected readonly icon = faListCheck;
  protected readonly groups = computed(() => {
    const { itCompliance, management } = this.obligations();
    return [
      { label: 'Dla zarządu', items: management },
      { label: 'Dla IT i compliance', items: itCompliance },
    ].filter(({ items }) => items.length > 0);
  });
}
