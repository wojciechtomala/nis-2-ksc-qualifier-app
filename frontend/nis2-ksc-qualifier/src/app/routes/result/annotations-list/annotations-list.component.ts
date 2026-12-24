import { Component, input } from '@angular/core';
import type { Report } from 'nis2-ksc-rules-engine';
import { AnnotationsListItemComponent } from '../annotations-list-item/annotations-list-item.component';

@Component({
  imports: [AnnotationsListItemComponent],
  selector: 'app-annotations-list',
  styleUrl: './annotations-list.component.scss',
  templateUrl: './annotations-list.component.html',
})
export class AnnotationsListComponent {
  readonly items = input.required<Report['annotations']>();
}
