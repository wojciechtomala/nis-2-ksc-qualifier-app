# Silnik reguł kwalifikatora NIS 2 / KSC

Pakiet `nis2-ksc-rules-engine` jest jedynym miejscem w projekcie, w którym zapisane są reguły odpowiedzi na pytanie „Czy moja firma podlega pod NIS 2 / KSC?”. Backend i frontend korzystają z tego samego kodu i tych samych danych, więc nie mogą dać różnych wyników.

Pakiet przyjmuje odpowiedzi z ankiety i datę oceny. Zwraca status podmiotu, powody, podstawę prawną z cytatami, terminy, obowiązki, adnotacje i właściwe organy. Nie łączy się z siecią ani z bazą, nie czyta zegara i nie ma zależności uruchomieniowych. Te same odpowiedzi i ta sama data dają zawsze ten sam wynik.

Stan prawny i wersja reguł są w `src/data/constants.json` (`LAW_AS_OF`, `RULES_VERSION`). Uzasadnienie reguł, przyjęte interpretacje i lista kwestii otwartych są w `docs/project-summary.md`.

## Zasada działania

Reguły są danymi w plikach JSON, a kod TypeScript tylko je odczytuje i stosuje. Ocena przebiega w pięciu krokach:

1. `flow.ts` przechodzi pytania po kolei, pokazuje tylko te, których warunek jest spełniony, i pomija odpowiedzi na pytania ukryte.
2. Zaznaczone działalności zamieniają się w rodzaje podmiotów z załączników, a pytania kontrolne sprawdzają warunki z tych załączników.
3. `size.ts` ustala kategorię wielkości z danych z grupą, zasadą dwóch lat i kursem NBP.
4. `assessment.ts` stosuje do każdego rodzaju jego reżim z `regimes.json`. Status podmiotu to najwyższy ze statusów wszystkich rodzajów i podstaw szczególnych (art. 5 ust. 4 ustawy).
5. `result.ts` i `report.ts` dodają terminy, adnotacje, obowiązki i treść przepisów.

Odpowiedź „nie wiem” na pytanie o status uruchamia ocenę dla każdej możliwej odpowiedzi. Gdy wszystkie wersje dają ten sam status, brak wiedzy nie zmienia statusu i wynik ma tylko uwagę o tym pytaniu. W przeciwnym razie wynik to `UNDETERMINED` z listą pytań, które trzeba wyjaśnić.

## Struktura

| Plik | Zawartość |
|---|---|
| `src/data/questions.json` | pytania ankiety, warunki ich pokazania, odpowiedzi i ich skutki |
| `src/data/verification-questions.json` | pytania sprawdzające warunki z załączników (na przykład koncesja albo usługa tylko na własne potrzeby) |
| `src/data/activities.json` | 146 rodzajów podmiotów z załączników nr 1 i 2 z cytatem, reżimem, organem i odpowiednikiem w NIS 2 |
| `src/data/sectors.json` | sektory i organy właściwe |
| `src/data/regimes.json` | status według wielkości albo stały, dla każdej grupy podmiotów |
| `src/data/rules.json` | 87 reguł z podstawą prawną |
| `src/data/provisions.json` | treść 204 cytowanych przepisów ustawy |
| `src/data/constants.json` | progi wielkości, daty, okresy, kary i limity |
| `src/data/messages.json` | teksty wyniku: statusy, powody, adnotacje, terminy, komunikaty walidacji, następne kroki |
| `src/data/obligations.json` | obowiązki dla zarządu oraz dla IT i compliance |
| `src/data/legal-acts.json` | akty prawne i źródła |
| `src/data/examples.json` | 5 fikcyjnych podmiotów do prezentacji i testów |
| `src/consistency.ts` | kontrola, czy wszystkie dane wskazują na istniejące elementy |
| `src/index.ts` | publiczne API pakietu |

## Użycie

| Funkcja | Do czego służy |
|---|---|
| `surveyState(answers, assessmentDate)` | pytania widoczne teraz, błędy, ostrzeżenia, poprawki i informacja, czy ankieta jest kompletna |
| `assess(answers, assessmentDate)` | `errors`, `warnings`, `result` (kody) i `report` (gotowe teksty z podstawą prawną) |
| `answersToSend(answers)` | odpowiedzi bez nazwy podmiotu i opisu działalności, które zostają w przeglądarce |
| `answersToSave(answers)` | odpowiedzi bez danych liczbowych i innych, których nie wolno zapisywać w bazie |
| `checkDefinitions()` | lista niespójności w danych; pusta lista oznacza, że reguły są spójne |
| `describeProvision(reference)` | nazwa i treść wskazanego przepisu |
| `definitions`, `examples`, `RULES_VERSION`, `LAW_AS_OF` | dane do wyświetlenia |

`assess` i `surveyState` przyjmują dowolne dane i nie zgłaszają wyjątków. Niepoprawne odpowiedzi wracają w `errors` z kodem i komunikatem dla użytkownika.

### Backend

```ts
import { answersToSend, assess } from 'nis2-ksc-rules-engine';

const { errors, warnings, result, report } = assess(answersToSend(answers), '2026-12-22');
```

API udostępnia silnik pod dwoma adresami:

- `GET /api/v1/survey` zwraca wersję reguł, stan prawny, definicje i przykłady,
- `POST /api/v1/assessment` przyjmuje `{ "rulesVersion", "assessmentDate", "answers" }` i zwraca `{ "result", "report", "warnings" }`; błędne odpowiedzi dają 400, a inna wersja reguł 409.

### Frontend

```ts
import { Component, computed, signal } from '@angular/core';
import { assess, surveyState, type Answer, type Answers } from 'nis2-ksc-rules-engine';

@Component({
  selector: 'app-survey',
  template: `
    @for (question of state().questions; track question.key) {
      <p>{{ question.text }}</p>
    }
    @if (assessment(); as outcome) {
      <h2>{{ outcome.report?.status?.label }}</h2>
    }
  `,
})
export class Survey {
  private readonly assessmentDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Warsaw' }).format(new Date());
  private readonly answers = signal<Answers>({});
  protected readonly state = computed(() => surveyState(this.answers(), this.assessmentDate));
  protected readonly assessment = computed(() =>
    this.state().complete ? assess(this.state().answers, this.assessmentDate) : null,
  );

  protected setAnswer(key: string, value: Answer): void {
    this.answers.update((current) => ({ ...current, [key]: value }));
  }
}
```

Silnik z danymi waży około 350 kB (około 70 kB po kompresji gzip). Ekran ankiety najlepiej ładować leniwie, żeby nie przekroczyć budżetu 500 kB na start aplikacji:

```ts
import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: 'survey', loadComponent: () => import('./survey').then((m) => m.Survey) },
];
```

## Nazwy w kodzie

Pliki, zmienne, pola i kody mają nazwy angielskie, a teksty dla użytkownika (pytania, odpowiedzi, wynik, komunikaty) są po polsku.

| Pojęcie z ustawy lub ankiety | Nazwa w kodzie |
|---|---|
| podmiot kluczowy, podmiot ważny | `ESSENTIAL`, `IMPORTANT` |
| podlega innemu państwu UE, nie podlega, nierozstrzygnięty | `OTHER_MEMBER_STATE`, `NOT_COVERED`, `UNDETERMINED` |
| tak, nie, nie wiem, brak | `YES`, `NO`, `DONT_KNOW`, `NONE` |
| mikro-, małe, średnie i duże przedsiębiorstwo | `MICRO`, `SMALL`, `MEDIUM`, `LARGE` |
| rodzaj działalności (podmiotu) z załącznika | `activity` |
| reżim oceny, w tym dla nie-przedsiębiorcy | `regime`, `nonEntrepreneurRegime` |
| pytania kontrolne | `verificationQuestions` |
| podstawa prawna, przepisy, odwołanie do przepisu | `legalBasis`, `provisions`, `reference` |
| podstawy statusu inne niż działalność (np. decyzja organu) | `grounds` |
| adnotacje do wyniku | `flags` w wyniku, `annotations` w raporcie |
| organ właściwy | `authority` |
| wykaz podmiotów, stan wpisu, wpis z urzędu | `REGISTER`, `registration`, `EX_OFFICIO` |
| wariant terminów, termin obowiązków, termin audytu | `variant`, `obligationsDue`, `auditDue` |
| zasada dwóch lat, wyjątek grupy kapitałowej | `twoYearRule`, `groupException` |
| przed nowelizacją ustawy z 3.04.2026, po nowelizacji | `BEFORE_AMENDMENT`, `AFTER_AMENDMENT` |
| operator usługi kluczowej (OUK) | `OES` (operator of essential services) |
| system zarządzania bezpieczeństwem informacji (SZBI) | `ISMS` |
| przedsiębiorca komunikacji elektronicznej, telekomunikacyjny | `ELECTRONIC_COMMS`, `TELECOM` |
| dostawca usług zaufania | `TSP` |
| gmina, powiat, województwo | `MUNICIPALITY`, `COUNTY`, `VOIVODESHIP` |

Oznaczenia reguł (`KSC-…`, `INT-NIEWIEM`), rodzajów działalności (`Z1.EN.6`), sektorów (`EN`, `ZD`) i przepisów (`KSC art. 5 ust. 1`) zostały bez zmian. Są takie same jak w `docs/KSC-Summary.md`, `docs/project-summary.md` i w ustawie, więc każdą regułę można odszukać w źródle.

## Jak zmienić regułę

1. Popraw dane w `src/data`. Kod trzeba zmienić tylko wtedy, gdy przepis wprowadza nowy rodzaj warunku.
2. Dodaj podstawę prawną do reguły w `rules.json` i treść przepisu do `provisions.json`.
3. Podnieś `RULES_VERSION`, a gdy zmieniło się prawo, także `LAW_AS_OF`.
4. Dopisz przypadek do `test/test-cases.ts`.
5. Uruchom `npm test`. Kontrola spójności wskaże brakujące przepisy, literówki w identyfikatorach i puste teksty.

| Zmiana | Plik |
|---|---|
| próg wielkości, termin, kwota kary | `constants.json` |
| nowy rodzaj podmiotu w załączniku | `activities.json` (pole `regime` wskazuje sposób oceny) |
| inny status dla danej wielkości | `regimes.json` |
| nowe pytanie albo warunek jego pokazania | `questions.json` lub `verification-questions.json` |
| tekst wyniku, adnotacja, następny krok | `messages.json` |
| nowy obowiązek | `obligations.json` |

Cztery reguły są stosowane w kodzie, a nie w danych: wyjątek grupy kapitałowej z art. 5 ust. 6 i 7 ustawy (`KSC-GRUPA-K`, `KSC-GRUPA-W` w `assessment.ts`), pierwszeństwo wyższego statusu (`KSC-PIER` w `result.ts`) i odpowiedź „nie wiem” (`INT-NIEWIEM` w `result.ts`).

## Testy

```bash
cd rules-engine
npm install
npm test
npm run typecheck
npm run audit
```

Testy obejmują 68 przypadków ze specyfikacji, progi wielkości, terminy, status każdego rodzaju działalności dla każdej wielkości, walidację, raport, podstawy prawne i losowe ankiety, na których sprawdzane są ogólne własności oceny.

Backend i frontend budują pakiet same przed uruchomieniem, testami i budowaniem (skrypt `rules`), więc po zmianie reguł nie trzeba robić nic więcej. Katalog `dist` nie trafia do repozytorium.

## Ograniczenia

Wynik jest wstępną oceną, a nie poradą prawną. Silnik nie sprawdza prawdziwości odpowiedzi i nie zna decyzji organów wydanych po dacie `LAW_AS_OF`.
