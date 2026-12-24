import { PATHS } from '@shared/constants/paths.constants';

export function pathTo(place: string): string {
  return place === PATHS.summary || place === PATHS.result
    ? `/${place}`
    : `/${PATHS.survey}/${place}`;
}
