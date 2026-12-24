import { Component, input } from '@angular/core';
import type { Report } from 'nis2-ksc-rules-engine';
import { ObligationsListItemComponent } from '../obligations-list-item/obligations-list-item.component';

@Component({
  imports: [ObligationsListItemComponent],
  selector: 'app-obligations-list',
  styleUrl: './obligations-list.component.scss',
  templateUrl: './obligations-list.component.html',
})
export class ObligationsListComponent {
  readonly items = input.required<Report['obligations']['management']>();
}
