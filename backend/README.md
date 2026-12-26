# API kwalifikatora

Serwer w Node.js, Express 5 i TypeScript. Ocenia odpowiedzi z ankiety za pomocą pakietu [`rules-engine`](../rules-engine/README.md) i pobiera kurs euro z NBP. Nie ma bazy danych i niczego nie zapisuje.

## Uruchomienie

```bash
cd backend
npm install
npm run dev
```

Dokumentacja API z przykładami, które można od razu wysłać, jest pod adresem http://localhost:3000/api/docs.

| Adres                                  | Działanie                                                       |
| -------------------------------------- | --------------------------------------------------------------- |
| `POST /api/v1/assessment`              | ocena odpowiedzi z ankiety                                      |
| `GET /api/v1/survey`                   | pytania, reguły i przykłady                                     |
| `GET /api/v1/nbp-rate?date=2025-12-31` | średni kurs euro NBP                                            |
| `GET /api/v1/health`                   | stan API                                                        |
| `GET /api/docs`                        | dokumentacja w Swaggerze                                        |
| `GET /api/docs/openapi.json`           | ten sam opis w formacie OpenAPI 3.1, np. do importu w Postmanie |

| Polecenie                            | Działanie                               |
| ------------------------------------ | --------------------------------------- |
| `npm run dev`                        | serwer z odświeżaniem po zmianie kodu   |
| `npm run build`, `npm start`         | wersja produkcyjna w `dist` i jej start |
| `npm test`                           | testy (Vitest i Supertest)              |
| `npm run typecheck`, `npm run audit` | kontrola typów i audyt zależności       |

## Budowa

```
src/
  routes/       adresy API i strona Swaggera
  models/       klasy żądań i odpowiedzi z dekoratorami
  validators/   własne dekoratory i funkcja `validate`
  swagger/      opis API zbudowany z modeli, przykłady
  services/     kurs euro z NBP
  middleware/   odpowiedzi na błędy
  config/       konfiguracja ze zmiennych środowiskowych, dziennik
test/           testy
```

## Modele i Swagger

Każde żądanie i każda odpowiedź ma klasę w `src/models`:

```ts
export class EuroRateQueryModel {
  @IsNotAfter(todayInPoland, 'Data nie może być z przyszłości')
  @IsNotBefore(FIRST_TABLE_DATE, `NBP udostępnia kursy od ${formatDate(FIRST_TABLE_DATE)}`)
  @IsIsoDate()
  @JSONSchema({ description: 'Dzień bilansowy', example: '2025-12-31' })
  date!: string;
}
```

- Dekoratory [class-validator](https://github.com/typestack/class-validator) sprawdzają żądanie, a z tych samych dekoratorów powstaje opis w Swaggerze, więc dokumentacja mówi to samo co walidacja.
- `validate(Model, dane)` zwraca obiekt modelu albo odpowiada kodem 400 z listą pól do poprawienia. Pole spoza modelu też jest błędem.
- Dekoratory działają od dołu, a `validate` podaje pierwszy błąd pola, dlatego `@IsIsoDate()` stoi pod zakresem dat.
- Same odpowiedzi z ankiety sprawdza `rules-engine`, bo to, które pytania są wymagane, zależy od wcześniejszych odpowiedzi.
- Klasy odpowiedzi implementują typy z `rules-engine` (`implements`). Gdy silnik zmieni typ pola, `npm run typecheck` wskaże model do poprawienia.

Nowe pole wymaga dekoratora typu i `@JSONSchema` z opisem. Test `docs.test.ts` wywołuje w API każdy udokumentowany kod odpowiedzi i sprawdza, czy treść zgadza się z opisem w Swaggerze.
