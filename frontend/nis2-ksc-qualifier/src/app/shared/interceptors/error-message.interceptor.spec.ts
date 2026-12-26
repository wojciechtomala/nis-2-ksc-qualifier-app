import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { NO_CONNECTION } from '@shared/constants/api.constants';
import { errorMessageInterceptor } from './error-message.interceptor';

const URL = '/api/v1/assessment';

describe('błąd zapytania do serwera', () => {
  let http: HttpTestingController;
  let response: Promise<unknown>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([errorMessageInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    response = firstValueFrom(TestBed.inject(HttpClient).get(URL));
  });

  it('zamienia się na komunikat z serwera wraz z przyczynami', async () => {
    const details = [{ field: 'assessmentDate', message: 'Data oceny nie może być z przyszłości' }];
    http
      .expectOne(URL)
      .flush({ error: 'Niepoprawne dane wejściowe', details }, { status: 400, statusText: '' });

    await expect(response).rejects.toThrow(
      'Niepoprawne dane wejściowe: Data oceny nie może być z przyszłości',
    );
  });

  it('bez listy przyczyn zamienia się na sam komunikat z serwera', async () => {
    const error = 'Ankieta korzysta z innej wersji reguł. Odśwież stronę i oceń ponownie.';
    const details = { rulesVersion: '2026.12.22.2' };
    http.expectOne(URL).flush({ error, details }, { status: 409, statusText: '' });

    await expect(response).rejects.toThrow(error);
  });

  it.each([
    ['brak odpowiedzi', 0, null],
    ['odpowiedź, która nie pochodzi z aplikacji', 502, '<html>Bad Gateway</html>'],
  ])('%s zamienia się na prośbę o ponowienie próby', async (_, status, body) => {
    http.expectOne(URL).flush(body, { status, statusText: '' });

    await expect(response).rejects.toThrow(NO_CONNECTION);
  });
});
