import { Component, input } from '@angular/core';
import { faScaleBalanced } from '@fortawesome/free-solid-svg-icons';
import type { RuleDescription } from 'nis2-ksc-rules-engine';
import { Nis2EquivalentPipe } from '@shared/pipes/nis2-equivalent.pipe';
import { DisclosureContainerComponent } from '@shared/ui/components/disclosure-container/disclosure-container.component';
import { LegalBasisListComponent } from '@shared/ui/components/legal-basis-list/legal-basis-list.component';

@Component({
  imports: [DisclosureContainerComponent, LegalBasisListComponent, Nis2EquivalentPipe],
  selector: 'app-rules-list-item',
  styleUrl: './rules-list-item.component.scss',
  templateUrl: './rules-list-item.component.html',
})
export class RulesListItemComponent {
  readonly rule = input.required<RuleDescription>();

  protected readonly icon = faScaleBalanced;
}
