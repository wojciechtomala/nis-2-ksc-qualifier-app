import { Routes } from '@angular/router';
import { FIRST_PART, PATHS } from '@shared/constants/paths.constants';
import { availabilityGuard } from '@shared/guards/availability.guard';
import { partTitleResolver } from '@shared/resolvers/part-title.resolver';
import { pathTo } from '@shared/utils/paths.utils';

export const routes: Routes = [
  {
    path: `${PATHS.survey}/:part`,
    canActivate: [availabilityGuard],
    title: partTitleResolver,
    loadComponent: () =>
      import('./survey/survey-container-wrapper/survey-container-wrapper.component').then(
        ({ SurveyContainerWrapperComponent }) => SurveyContainerWrapperComponent,
      ),
  },
  {
    path: PATHS.summary,
    canActivate: [availabilityGuard],
    title: 'Podsumowanie',
    loadComponent: () =>
      import('./summary/summary-container-wrapper/summary-container-wrapper.component').then(
        ({ SummaryContainerWrapperComponent }) => SummaryContainerWrapperComponent,
      ),
  },
  {
    path: PATHS.result,
    canActivate: [availabilityGuard],
    title: 'Wynik',
    loadComponent: () =>
      import('./result/result-container-wrapper/result-container-wrapper.component').then(
        ({ ResultContainerWrapperComponent }) => ResultContainerWrapperComponent,
      ),
  },
  { path: '**', redirectTo: pathTo(FIRST_PART) },
];
