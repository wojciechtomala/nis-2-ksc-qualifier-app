import { Component, input, output } from '@angular/core';
import type { Report } from 'nis2-ksc-rules-engine';
import { AnnotationsContainerComponent } from '../annotations-container/annotations-container.component';
import { DeadlinesContainerComponent } from '../deadlines-container/deadlines-container.component';
import { JustificationContainerComponent } from '../justification-container/justification-container.component';
import { NextStepsContainerComponent } from '../next-steps-container/next-steps-container.component';
import { ObligationsContainerComponent } from '../obligations-container/obligations-container.component';
import { RegistrationContainerComponent } from '../registration-container/registration-container.component';
import { ResultActionsContainerComponent } from '../result-actions-container/result-actions-container.component';
import { SizeContainerComponent } from '../size-container/size-container.component';
import { SourcesContainerComponent } from '../sources-container/sources-container.component';
import { StatusContainerComponent } from '../status-container/status-container.component';
import { UndeterminedContainerComponent } from '../undetermined-container/undetermined-container.component';

@Component({
  imports: [
    AnnotationsContainerComponent,
    DeadlinesContainerComponent,
    JustificationContainerComponent,
    NextStepsContainerComponent,
    ObligationsContainerComponent,
    RegistrationContainerComponent,
    ResultActionsContainerComponent,
    SizeContainerComponent,
    SourcesContainerComponent,
    StatusContainerComponent,
    UndeterminedContainerComponent,
  ],
  selector: 'app-result-container',
  styleUrl: './result-container.component.scss',
  templateUrl: './result-container.component.html',
})
export class ResultContainerComponent {
  readonly companyName = input.required<string>();
  readonly report = input.required<Report>();

  readonly openQuestion = output<string>();
  readonly openSummary = output();
  readonly restart = output();
}
