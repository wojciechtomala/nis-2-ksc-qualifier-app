import { Component, computed, inject } from '@angular/core';
import {
  IconDefinition,
  faCheck,
  faListCheck,
  faMinus,
  faScaleBalanced,
} from '@fortawesome/free-solid-svg-icons';
import { definitions, type Block } from 'nis2-ksc-rules-engine';
import { PATHS } from '@shared/constants/paths.constants';
import type { Step, StepState } from '@shared/models/step.model';
import type { SurveyPart } from '@shared/models/survey-part.model';
import { SurveyNavigationService } from '@shared/services/survey-navigation.service';
import { SurveyStore } from '@shared/store/survey.store';
import { StepsContainerComponent } from '@shared/ui/components/steps-container/steps-container.component';
import { pathTo } from '@shared/utils/paths.utils';

const STATE_ICONS: Partial<Record<StepState, IconDefinition>> = {
  done: faCheck,
  skipped: faMinus,
};

@Component({
  imports: [StepsContainerComponent],
  selector: 'app-steps-container-wrapper',
  templateUrl: './steps-container-wrapper.component.html',
})
export class StepsContainerWrapperComponent {
  private readonly navigation = inject(SurveyNavigationService);
  private readonly store = inject(SurveyStore);

  protected readonly dontKnow = computed(() => this.store.state().dontKnow);
  protected readonly steps = computed<Step[]>(() => [
    ...definitions.blocks.map((block) => this.blockStep(block)),
    this.finalStep(PATHS.summary, 'Podsumowanie', faListCheck),
    this.finalStep(PATHS.result, 'Wynik', faScaleBalanced),
  ]);

  private readonly upcomingBlocks = computed(() => {
    if (this.store.complete()) return [];
    const reached = this.store.firstIncomplete()?.block.id;
    const ids = definitions.blocks.map(({ id }) => id);
    return ids.slice(
      Math.max(
        ids.findIndex((id) => id === reached),
        0,
      ),
    );
  });

  private blockStep({ id, name }: Block): Step {
    const place = this.navigation.place();
    const parts = this.store.parts().filter(({ block }) => block.id === id);
    const state = this.blockState(id, parts);
    return {
      path: pathTo(id),
      name,
      mark: id,
      icon: STATE_ICONS[state] ?? null,
      state,
      available: parts.length > 0 && this.navigation.isAvailable(id),
      parts: parts.map((part) => ({
        path: pathTo(part.id),
        name: part.title ?? name,
        current: part.id === place,
        available: this.navigation.isAvailable(part.id),
      })),
    };
  }

  private blockState(block: string, parts: readonly SurveyPart[]): StepState {
    if (parts.some(({ id }) => id === this.navigation.place())) return 'current';
    if (this.upcomingBlocks().includes(block)) return 'upcoming';
    return parts.length > 0 ? 'done' : 'skipped';
  }

  private finalStep(place: string, name: string, icon: IconDefinition): Step {
    return {
      path: pathTo(place),
      name,
      mark: '',
      icon,
      state: this.navigation.place() === place ? 'current' : 'upcoming',
      available: this.navigation.isAvailable(place),
      parts: [],
    };
  }
}
