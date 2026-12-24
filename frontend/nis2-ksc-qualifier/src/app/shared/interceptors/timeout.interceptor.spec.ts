import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { REQUEST_TIMEOUT } from '@shared/constants/api.constants';
import { timeoutInterceptor } from './timeout.interceptor';

const URL = '/api/v1/assessment';

describe('zapytanie do serwera', () => {
  it('ma limit czasu', () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([timeoutInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    TestBed.inject(HttpClient).get(URL).subscribe();

    const { request } = TestBed.inject(HttpTestingController).expectOne(URL);
    expect(request.timeout).toBe(REQUEST_TIMEOUT);
  });
});
