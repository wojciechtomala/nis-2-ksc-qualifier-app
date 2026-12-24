import { Service, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FIRST_PART, PATHS } from '@shared/constants/paths.constants';
import { SurveyStore } from '@shared/store/survey.store';
import { pathTo } from '@shared/utils/paths.utils';

@Service()
export class SurveyNavigationService {
  private readonly router = inject(Router);
  private readonly store = inject(SurveyStore);

  readonly place = computed(
    () => this.router.lastSuccessfulNavigation()?.finalUrl?.toString().split('/').at(-1) ?? '',
  );
  readonly resumePlace = computed(() =>
    this.store.complete() ? PATHS.summary : (this.store.firstIncomplete()?.id ?? FIRST_PART),
  );

  private readonly places = computed(() => [
    ...this.store.parts().map(({ id }) => id),
    PATHS.summary,
    PATHS.result,
  ]);

  isAvailable(place: string): boolean {
    if (place === PATHS.result) return this.store.report() !== null;
    if (place === PATHS.summary) return this.store.complete();
    return place === FIRST_PART || this.store.isAvailable(place);
  }

  open(place: string): Promise<boolean> {
    return this.router.navigateByUrl(pathTo(place));
  }

  next(): Promise<boolean> {
    return this.move(1);
  }

  back(): Promise<boolean> {
    return this.move(-1);
  }

  private move(step: number): Promise<boolean> {
    const places = this.places();
    return this.open(places[places.indexOf(this.place()) + step] ?? FIRST_PART);
  }
}
