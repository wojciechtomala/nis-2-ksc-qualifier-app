# Formularz „Czy moja firma podlega pod NIS 2 / KSC?”

Aplikacja w Angularze 22 z jednym formularzem: pytania podzielone na części, podsumowanie odpowiedzi i wynik z podstawą prawną. Kontrolki pochodzą z Angular Material, a ikony z Font Awesome.

Formularz nie ma własnych reguł. Pytania, warunki ich wyświetlania, komunikaty błędów i cytaty przepisów daje pakiet [`rules-engine`](../../rules-engine/README.md), a wynik oblicza API (`POST /api/v1/assessment`). Odpowiedzi są tylko w pamięci otwartej karty. Nazwa podmiotu i opis działalności nie są wysyłane do API.

## Uruchomienie

Potrzebny jest Node.js 24.15+ albo 22.22.3+. Najpierw uruchom API (`npm install` i `npm run dev` w katalogu `backend`), a potem formularz:

```bash
npm install
npm start
```

Adres: http://localhost:4200. Żądania do `/api` trafiają do `http://localhost:3000` (`proxy.conf.json`). Całość w Dockerze uruchamia `docker compose up --build` w katalogu głównym projektu; formularz jest wtedy pod adresem http://localhost:8080.

## Polecenia

| Polecenie       | Działanie                                                                             |
| --------------- | ------------------------------------------------------------------------------------- |
| `npm start`     | serwer deweloperski z odświeżaniem po zmianie kodu                                    |
| `npm run build` | wersja produkcyjna w `dist/`                                                          |
| `npm test`      | testy jednostkowe (Vitest); `npm test -- --no-watch` kończy pracę po jednym przebiegu |

## Adresy ekranów

| Adres           | Ekran                                                                                            |
| --------------- | ------------------------------------------------------------------------------------------------ |
| `/survey/:part` | część ankiety: `/survey/S`, `/survey/A`, sektor `/survey/F2-ICT`, pytania kontrolne `/survey/F3` |
| `/summary`      | podsumowanie i wysłanie odpowiedzi do oceny                                                      |
| `/result`       | wynik                                                                                            |

`availabilityGuard` otwiera tylko ekrany, do których wystarcza odpowiedzi. Każdy inny adres prowadzi do pierwszej nieuzupełnionej części albo do podsumowania.

## Budowa

```
src/
  app/
    app.component.ts     układ strony: nagłówek, lista kroków i otwarty ekran
    app.config.ts        router, HTTP z interceptorami, polskie daty
    routes/
      app.routes.ts      wszystkie adresy aplikacji
      survey/            pytania jednej części ankiety
      summary/           podsumowanie odpowiedzi
      result/            wynik z podstawą prawną
    shared/
      constants/         adresy, limity i kody pytań używane w kodzie
      directives/        fokus na nagłówku ekranu, stan błędu pola
      guards/            dostęp do ekranów
      interceptors/      limit czasu i komunikaty błędów HTTP
      models/            typy danych przekazywanych między komponentami
      pipes/             daty, odpowiedzi i przepisy zapisane słowami
      resolvers/         tytuł karty przeglądarki
      services/          API, nawigacja, okno potwierdzenia, polski kalendarz
      store/             odpowiedzi, formularz Signal Forms i wynik
      ui/components/     elementy wspólne dla ekranów i pola formularza
      ui/modals/         okna dialogowe
      utils/             liczby, daty, podział ankiety na części
      validators/        błędy z silnika reguł
  styles/                motyw Angular Material, kroje pisma i mixiny
  testing/               narzędzia testów, które wypełniają formularz jak użytkownik
```

Pliki z `shared` importuje się ścieżką `@shared/…`.

### Nazwy plików

Nazwa pliku kończy się rodzajem jego zawartości, a klasa albo funkcja w środku ma ten sam postfix:

| Postfix pliku     | Przykład                        | Nazwa w kodzie             |
| ----------------- | ------------------------------- | -------------------------- |
| `.component.ts`   | `survey-container.component.ts` | `SurveyContainerComponent` |
| `.directive.ts`   | `focus-on-open.directive.ts`    | `FocusOnOpenDirective`     |
| `.service.ts`     | `assessment.service.ts`         | `AssessmentService`        |
| `.store.ts`       | `survey.store.ts`               | `SurveyStore`              |
| `.schema.ts`      | `survey.schema.ts`              | `surveySchema`             |
| `.pipe.ts`        | `answer-text.pipe.ts`           | `AnswerTextPipe`           |
| `.guard.ts`       | `availability.guard.ts`         | `availabilityGuard`        |
| `.interceptor.ts` | `timeout.interceptor.ts`        | `timeoutInterceptor`       |
| `.resolver.ts`    | `part-title.resolver.ts`        | `partTitleResolver`        |
| `.validator.ts`   | `rules.validator.ts`            | `rulesValidator`           |

Typy, stałe i funkcje pomocnicze są w plikach `.model.ts`, `.constants.ts` i `.utils.ts`. Szablon, style i test mają tę samą nazwę co plik `.ts`: `survey-container.component.html`, `survey-container.component.scss`, `survey-container-wrapper.component.spec.ts`.

`ng generate` tworzy pliki z tymi samymi postfixami, bo są ustawione w `angular.json`, na przykład `npx ng generate component shared/ui/components/filters-container`.

### Nazwy komponentów

| Końcówka nazwy       | Zadanie                                                                                   |
| -------------------- | ----------------------------------------------------------------------------------------- |
| `-container-wrapper` | łączy fragment ekranu z magazynem, serwisami i routerem; nie ma własnego układu           |
| `-container`         | układ fragmentu ekranu; dane dostaje przez `input()`, a zdarzenia oddaje przez `output()` |
| `-list`              | lista elementów                                                                           |
| `-list-item`         | jeden element listy                                                                       |
| `-field`             | pole formularza z kontrolką Angular Material                                              |
| `-modal`             | okno dialogowe                                                                            |

Przykład: `survey-container-wrapper` → `survey-container` → `questions-list` → `questions-list-item` → `question-field-container` → `number-field`. Każdy komponent ma własny katalog.

### Stan i formularz

Odpowiedzi są w jednym sygnale w `shared/store/survey.store.ts`. Na nim działa formularz Signal Forms (`form()` z `@angular/forms/signals`), a `survey.schema.ts` przenosi do jego pól to, co mówi silnik reguł: które pytania są widoczne, które odpowiedzi są błędne i które poprawiono. Pola z `shared/ui/components` łączą się z formularzem dyrektywą `[formField]`. Komponenty wymieniają dane tylko przez sygnały: `input()`, `output()` i `model()`.

### Style

Style są w SCSS. Rozmiary podaje się w pikselach i procentach, a układ opiera się na `grid` i `flex`. Kolory i ustawienia Angular Material są w `styles/_theme.scss`, a wspólne mixiny w `styles/_sheet.scss` i `styles/_breakpoints.scss` (`@use 'sheet'`).

W kodzie nie ma komentarzy.
