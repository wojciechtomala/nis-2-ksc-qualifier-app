import type { Page } from '@playwright/test';
import { API } from '@shared/constants/api.constants';
import type { AssessmentRequest } from '@shared/models/assessment-request.model';

export class AssessmentApiMock {
  constructor(private readonly page: Page) {}

  async nextRequest(): Promise<AssessmentRequest> {
    const request = await this.page.waitForRequest(API.assessment);
    return request.postDataJSON() as AssessmentRequest;
  }

  async changeRequest(change: Partial<AssessmentRequest>): Promise<void> {
    await this.page.route(API.assessment, (route) => {
      const request = route.request().postDataJSON() as AssessmentRequest;
      return route.continue({ postData: { ...request, ...change } });
    });
  }

  async respond(status: number, json: object): Promise<void> {
    await this.page.route(API.assessment, (route) => route.fulfill({ json, status }));
  }

  async respondWithErrorPage(status: number): Promise<void> {
    await this.page.route(API.assessment, (route) =>
      route.fulfill({ body: '<h1>Error</h1>', contentType: 'text/html', status }),
    );
  }

  async disconnect(): Promise<void> {
    await this.page.route(API.assessment, (route) => route.abort());
  }

  async reconnect(): Promise<void> {
    await this.page.unroute(API.assessment);
  }

  async hold(): Promise<() => void> {
    const { promise: released, resolve: release } = Promise.withResolvers<void>();
    await this.page.route(API.assessment, async (route) => {
      await released;
      await route.continue();
    });
    return release;
  }
}
