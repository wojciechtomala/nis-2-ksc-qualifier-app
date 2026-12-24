import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SurveyNavigationService } from '@shared/services/survey-navigation.service';
import { pathTo } from '@shared/utils/paths.utils';

export const availabilityGuard: CanActivateFn = ({ url }) => {
  const navigation = inject(SurveyNavigationService);
  const place = url.at(-1)?.path ?? '';
  return navigation.isAvailable(place) || inject(Router).parseUrl(pathTo(navigation.resumePlace()));
};
