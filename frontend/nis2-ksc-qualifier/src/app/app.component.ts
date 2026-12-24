import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SurveyStore } from '@shared/store/survey.store';
import { HeaderContainerComponent } from '@shared/ui/components/header-container/header-container.component';
import { StepsContainerWrapperComponent } from '@shared/ui/components/steps-container-wrapper/steps-container-wrapper.component';

@Component({
  host: { '(window:beforeunload)': 'warnBeforeLeaving($event)' },
  imports: [HeaderContainerComponent, RouterOutlet, StepsContainerWrapperComponent],
  selector: 'app-root',
  styleUrl: './app.component.scss',
  templateUrl: './app.component.html',
})
export class AppComponent {
  private readonly store = inject(SurveyStore);

  protected warnBeforeLeaving(event: Event): void {
    if (this.store.started()) event.preventDefault();
  }
}
