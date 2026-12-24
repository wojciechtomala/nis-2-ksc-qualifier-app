import { HttpResourceRef, httpResource } from '@angular/common/http';
import { Service, Signal } from '@angular/core';
import { API } from '@shared/constants/api.constants';
import type { NbpRate } from '@shared/models/nbp-rate.model';

@Service()
export class NbpRateService {
  rateOn(date: Signal<string | null>): HttpResourceRef<NbpRate | undefined> {
    return httpResource<NbpRate>(() => {
      const day = date();
      return day === null ? undefined : { url: API.nbpRate, params: { date: day } };
    });
  }
}
