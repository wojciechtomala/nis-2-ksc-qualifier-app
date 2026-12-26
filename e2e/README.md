# Testy E2E

Testy w [Playwright](https://playwright.dev) przechodzą przez aplikację tak jak użytkownik: otwierają ankietę w przeglądarce, odpowiadają na pytania i sprawdzają wynik z prawdziwego API. Podstawione są tylko odpowiedzi NBP i awarie serwera. Dane firm są fikcyjne.

## Uruchomienie

Testy same włączają API i formularz na portach 3100 i 4300, więc nie przeszkadza im uruchomiona aplikacja. Najpierw zainstaluj pakiety w `backend`, `frontend/nis2-ksc-qualifier` i `e2e` (`npm install` w każdym z tych katalogów), a potem przeglądarki:

```bash
cd e2e
npm run browsers
npm test
```

Najpierw terminal pokazuje budowanie i start API (`[api]`) oraz formularza (`[form]`), a potem testy. Jeśli testy się nie zaczną, przyczyna jest w tych liniach.

Formularz jest budowany tak jak do wdrożenia, ale bez ostatniego etapu łączenia plików (`NG_BUILD_OPTIMIZE_CHUNKS` w `playwright.config.ts`). Ten etap używa biblioteki `rolldown`, która na niektórych komputerach z Windows się nie wczytuje, a wtedy serwer formularza kończy pracę. Wersję zbudowaną w całości sprawdza `npm run test:docker`.

| Polecenie                            | Działanie                                                                         |
| ------------------------------------ | --------------------------------------------------------------------------------- |
| `npm test`                           | wszystkie testy w Chromium, Firefoksie, WebKicie i na dwóch telefonach            |
| `npm test -- --project=chromium`     | testy w jednej przeglądarce (`chromium`, `firefox`, `webkit`, `mobile-chrome`, …) |
| `npm test -- tests/survey`           | testy z jednego katalogu                                                          |
| `npm run test:ui`                    | okno z podglądem każdego kroku                                                    |
| `npm run test:docker`                | te same testy na obrazach z `docker-compose.yml` oraz testy nagłówków nginx       |
| `npm run report`                     | raport HTML z ostatniego uruchomienia                                             |
| `npm run typecheck`, `npm run audit` | kontrola typów i audyt zależności                                                 |

Na czterech rdzeniach testy w Chromium trwają około 3 minut, a wszystkie około 15 minut, dlatego na co dzień wystarczy `--project=chromium`.

Wariant z Dockerem wymaga tylko pakietów w `e2e` i uruchomionego Docker Desktop. Kontenery działają na portach 8180 i 3180, a po testach są usuwane. Komunikaty o braku połączenia z API na początku są normalne: testy czekają, aż kontenery będą gotowe.

Po nieudanym teście w `test-results` zostają zrzut ekranu i zapis przebiegu.

## Architektura

```
tests/          scenariusze, jeden katalog na obszar aplikacji
shared/
  pages/        strony: ankieta, podsumowanie, wynik, dokumentacja API
  components/   części stron: pytanie, lista kroków, sekcja wyniku, kalendarz, okno potwierdzenia
  flows/        droga przez kilka stron, np. od pierwszego pytania do wyniku
  fixtures/     `test` z gotowymi obiektami stron, stałą datą i kontrolą błędów w konsoli
  mocks/        podstawione odpowiedzi NBP i awarie serwera
  data/         fikcyjne firmy: odpowiedzi i oczekiwany wynik
  constants/, models/, setup/, utils/
```

- Scenariusz opisuje, co robi użytkownik i co powinien zobaczyć. Lokatory są tylko w `pages` i `components`.
- Elementy są wyszukiwane po roli i widocznym tekście, a pytania po kluczu, np. `H4`.
- Testy nie korzystają z pakietu `rules-engine`. Odpowiedzi i oczekiwane wyniki są zapisane tak, jak widzi je użytkownik, więc błąd w regułach nie zmieni po cichu oczekiwań.
- Każdy test ma własną kartę przeglądarki i datę 21.12.2026, więc kolejność testów i dzień uruchomienia nie mają znaczenia.
- Błąd w konsoli przeglądarki kończy test niepowodzeniem.
- Nowy przykład firmy wystarczy dodać do `shared/data/companies`. Test jego pełnej oceny powstanie sam.

## Zakres

| Katalog w `tests` | Testy | Co sprawdzają                                                                                                                                        |
| ----------------- | ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `assessment`      | 20    | pełna ocena 20 firm i instytucji: status, uzasadnienie, podstawa prawna, wielkość, terminy, adnotacje                                                |
| `survey`          | 62    | przechodzenie między częściami, wymagane odpowiedzi, liczby i daty, pytania zależne, poprawione odpowiedzi, limit „nie wiem”, kurs z NBP, data oceny |
| `summary`         | 6     | zapis odpowiedzi, zmiana odpowiedzi i powrót, ostrzeżenia                                                                                            |
| `result`          | 11    | treść wyniku, warianty „nie wiem”, unieważnienie wyniku po zmianie, „Wypełnij od nowa”                                                               |
| `errors`          | 7     | utrata połączenia, limit czasu, limit żądań, inna wersja reguł, odpowiedzi odrzucone przez serwer                                                    |
| `privacy`         | 5     | nazwa i opis nie są wysyłane, brak zapisu w przeglądarce, brak zapytań do innych serwerów, ostrzeżenie przed utratą odpowiedzi                       |
| `accessibility`   | 10    | WCAG 2.2 AA (axe), obsługa klawiaturą, fokus po zmianie ekranu                                                                                       |
| `mobile`          | 4     | ocena na telefonie, ekran o szerokości 320 px                                                                                                        |
| `swagger`         | 1     | ocena przykładowej firmy wysłana ze strony dokumentacji API                                                                                          |
| `docker`          | 4     | nagłówki bezpieczeństwa nginx i połączenie z API (tylko `npm run test:docker`)                                                                       |

## Wyniki

Stan z 26.12.2026, Playwright 1.66.1:

| Środowisko                                                    | Zaliczone testy |
| ------------------------------------------------------------- | --------------- |
| Chromium                                                      | 122 z 122       |
| Firefox                                                       | 122 z 122       |
| WebKit (silnik Safari)                                        | 122 z 122       |
| telefony: Pixel 7 (Chromium) i iPhone 15 (WebKit)             | 8 z 8           |
| obrazy Dockera: Chromium, Pixel 7 i testy z katalogu `docker` | 130 z 130       |

- Testy wykryły jeden błąd: przy innej wersji reguł na serwerze formularz pokazywał komunikat techniczny zamiast prośby o odświeżenie strony. Błąd jest poprawiony.
- Testy uruchomiono też na kopiach aplikacji z 22 celowo wprowadzonymi błędami, np. z wysyłaniem nazwy firmy na serwer albo z innym terminem w regułach. Wykryły wszystkie.
- `npm audit`: 0 podatności.

## Ograniczenia

- Kurs euro jest podstawiony, więc testy nie zauważą zmiany w API NBP.
- Skaner axe wykrywa tylko część problemów z dostępnością i nie zastępuje próby z czytnikiem ekranu.
- W kalendarzu Angular Material skaner pomija przycisk zmiany miesiąca. Jego nazwa dla czytników ekranu różni się od widocznego tekstu, co wynika z budowy biblioteki.
