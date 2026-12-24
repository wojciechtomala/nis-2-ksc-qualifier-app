import { Component, computed, input } from '@angular/core';
import { definitions, describeProvision } from 'nis2-ksc-rules-engine';
import { ExternalLinkComponent } from '@shared/ui/components/external-link/external-link.component';

@Component({
  imports: [ExternalLinkComponent],
  selector: 'app-legal-basis-list',
  styleUrl: './legal-basis-list.component.scss',
  templateUrl: './legal-basis-list.component.html',
})
export class LegalBasisListComponent {
  readonly references = input.required<readonly string[]>();

  protected readonly provisions = computed(() =>
    this.references().map((reference) => {
      const { act, label, quote } = describeProvision(reference);
      return { reference, label, quote, act: definitions.legalActs.find(({ id }) => id === act) };
    }),
  );
}
