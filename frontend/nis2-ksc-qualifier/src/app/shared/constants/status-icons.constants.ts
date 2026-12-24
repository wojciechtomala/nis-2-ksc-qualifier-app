import {
  IconDefinition,
  faBan,
  faCircleQuestion,
  faEarthEurope,
  faShield,
  faShieldHalved,
} from '@fortawesome/free-solid-svg-icons';
import type { ResultStatus } from 'nis2-ksc-rules-engine';

export const STATUS_ICONS: Record<ResultStatus, IconDefinition> = {
  ESSENTIAL: faShieldHalved,
  IMPORTANT: faShield,
  OTHER_MEMBER_STATE: faEarthEurope,
  NOT_COVERED: faBan,
  UNDETERMINED: faCircleQuestion,
};
