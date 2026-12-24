import { Component, input, output } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { faCodeBranch, faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons';
import type { Report } from 'nis2-ksc-rules-engine';
import { DisclosureContainerComponent } from '@shared/ui/components/disclosure-container/disclosure-container.component';
import { SheetSectionContainerComponent } from '@shared/ui/components/sheet-section-container/sheet-section-container.component';
import { StatusLabelComponent } from '../status-label/status-label.component';

const SHORT_TABLE = 8;

@Component({
  imports: [
    DisclosureContainerComponent,
    MatButton,
    SheetSectionContainerComponent,
    StatusLabelComponent,
  ],
  selector: 'app-undetermined-container',
  styleUrl: './undetermined-container.component.scss',
  templateUrl: './undetermined-container.component.html',
})
export class UndeterminedContainerComponent {
  readonly undetermined = input.required<NonNullable<Report['undetermined']>>();

  readonly openQuestion = output<string>();

  protected readonly icons = { section: faMagnifyingGlass, variants: faCodeBranch };
  protected readonly shortTable = SHORT_TABLE;
}
