import type { Page } from '@playwright/test';
import { API } from '@shared/constants/api.constants';
import type { NbpRate } from '@shared/models/nbp-rate.model';

export class NbpRateApiMock {
  constructor(private readonly page: Page) {}

  async respond(rate: NbpRate): Promise<void> {
    await this.page.route(API.nbpRate, (route) => route.fulfill({ json: rate }));
  }

  async fail(error: string): Promise<void> {
    await this.page.route(API.nbpRate, (route) => route.fulfill({ json: { error }, status: 502 }));
  }
}
