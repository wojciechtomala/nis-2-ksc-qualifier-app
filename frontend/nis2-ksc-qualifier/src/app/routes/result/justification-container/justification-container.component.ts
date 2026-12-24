import { Component, computed, input } from '@angular/core';
import { faScaleBalanced } from '@fortawesome/free-solid-svg-icons';
import type { Report } from 'nis2-ksc-rules-engine';
import type { JustificationItem } from '@shared/models/justification-item.model';
import { SheetSectionContainerComponent } from '@shared/ui/components/sheet-section-container/sheet-section-container.component';
import { JustificationListComponent } from '../justification-list/justification-list.component';
import { RulesListComponent } from '../rules-list/rules-list.component';

@Component({
  imports: [JustificationListComponent, RulesListComponent, SheetSectionContainerComponent],
  selector: 'app-justification-container',
  templateUrl: './justification-container.component.html',
})
export class JustificationContainerComponent {
  readonly report = input.required<Report>();

  protected readonly icon = faScaleBalanced;
  protected readonly texts = computed(() => {
    const { activities, notes, reasons } = this.report();
    const general = reasons.filter((text) => activities.every(({ reason }) => reason !== text));
    return [...general, ...notes];
  });
  protected readonly items = computed<JustificationItem[]>(() => {
    const { activities, grounds } = this.report();
    return [
      ...grounds.map(({ question, rule, status, text }) => ({
        id: question,
        title: text,
        status,
        description: '',
        nis2: null,
        reason: null,
        rules: [rule],
      })),
      ...activities.map((activity) => ({
        id: activity.id,
        title: activity.label,
        status: activity.status,
        description: this.describeAnnex(activity),
        nis2: activity.nis2,
        reason: activity.reason,
        rules: activity.rules,
      })),
    ];
  });

  private describeAnnex({ annex, quote, sector, subsector }: Report['activities'][number]): string {
    const place = subsector ? `sektor „${sector}”, podsektor „${subsector}”` : `sektor „${sector}”`;
    return `Załącznik nr ${annex}, ${place}: „${quote}”`;
  }
}
