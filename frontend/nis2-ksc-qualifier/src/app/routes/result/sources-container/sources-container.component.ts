import { Component, input } from '@angular/core';
import { faBook } from '@fortawesome/free-solid-svg-icons';
import type { Report } from 'nis2-ksc-rules-engine';
import { ExternalLinkComponent } from '@shared/ui/components/external-link/external-link.component';
import { SheetSectionContainerComponent } from '@shared/ui/components/sheet-section-container/sheet-section-container.component';

@Component({
  imports: [ExternalLinkComponent, SheetSectionContainerComponent],
  selector: 'app-sources-container',
  styleUrl: './sources-container.component.scss',
  templateUrl: './sources-container.component.html',
})
export class SourcesContainerComponent {
  readonly disclaimer = input.required<string>();
  readonly sources = input.required<Report['sources']>();

  protected readonly icon = faBook;
}
