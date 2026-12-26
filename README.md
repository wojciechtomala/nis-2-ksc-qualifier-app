# Czy moja firma podlega pod NIS 2 / KSC?

Ankieta online, która sprawdza, czy firma jest podmiotem kluczowym lub ważnym według ustawy o krajowym systemie cyberbezpieczeństwa (KSC) i dyrektywy NIS 2. Pyta o sektor, wielkość i wyjątki, a w wyniku podaje status firmy, podstawę prawną, obowiązki i terminy.

Wynik jest samooceną, a nie poradą prawną. Odpowiedzi nie są zapisywane.

## Z czego się składa

| Katalog                                                                | Zawartość                                                                            |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| [`rules-engine`](rules-engine/README.md)                               | pytania, reguły oceny i przepisy, wspólne dla API i formularza (TypeScript)          |
| [`backend`](backend/README.md)                                         | API: ocena odpowiedzi i kurs euro z NBP, dokumentacja w Swaggerze (Node.js, Express) |
| [`frontend/nis2-ksc-qualifier`](frontend/nis2-ksc-qualifier/README.md) | formularz ankiety i wynik (Angular, Angular Material)                                |
| [`e2e`](e2e/README.md)                                                 | testy E2E całej aplikacji w przeglądarkach (Playwright)                              |
| `docker`, `docker-compose.yml`                                         | uruchomienie całości w kontenerach                                                   |

## Wymagania

Docker Desktop albo, do pracy bez Dockera, Node.js 24.15+ lub 22.22.3+.

## Instalacja i uruchomienie

```bash
git clone https://github.com/wojciechtomala/nis-2-ksc-qualifier-app.git
cd nis-2-ksc-qualifier-app
docker compose up --build
```

Aplikacja działa pod adresem http://localhost:8080.

Bez Dockera uruchom API w jednym terminalu, a formularz w drugim. Aplikacja działa wtedy pod adresem http://localhost:4200.

```bash
cd backend
npm install
npm run dev
```

```bash
cd frontend/nis2-ksc-qualifier
npm install
npm start
```

Dokumentacja API (Swagger) jest w obu przypadkach pod adresem http://localhost:3000/api/docs.

## Autor

Wojciech Tomala
