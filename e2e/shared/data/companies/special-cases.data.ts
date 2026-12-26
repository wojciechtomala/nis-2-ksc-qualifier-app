import { SECTORS } from '@shared/constants/sectors.constants';
import { STATUS } from '@shared/constants/statuses.constants';
import { DEADLINES } from '@shared/data/deadlines.data';
import { TYPICAL_ANSWERS } from '@shared/data/typical-answers.data';
import { company } from '@shared/utils/company.utils';

export const POWER_PLANT = company({
  name: 'Elektrownia Demo sp. z o.o.',
  description: 'średnia spółka z dużej grupy kapitałowej, z niezależnym systemem',
  parts: {
    A: TYPICAL_ANSWERS.A,
    B: TYPICAL_ANSWERS.B,
    C: TYPICAL_ANSWERS.C,
    E: TYPICAL_ANSWERS.E,
    F: { F1: [SECTORS.energy] },
    'F2-EN': { 'F2.EN': ['Wytwarzanie energii elektrycznej'] },
    F3: { 'F3.CONCESSION.Z1.EN.6': 'Tak' },
    H: {
      ...TYPICAL_ANSWERS.H,
      H1: 'Tak',
      H4: '400',
      H5: '90 000 000',
      H6: '70 000 000',
      H8a: '120',
      H8b: '30 000 000',
      H8c: '25 000 000',
      H9: 'Tak',
      H10: 'Nie',
    },
    I: TYPICAL_ANSWERS.I,
  },
  result: {
    status: STATUS.important,
    explanation: 'Niezależny system lub brak wspólnych usług w grupie: status kluczowego odpada',
    statuses: { 'Wytwarzanie energii elektrycznej': STATUS.important },
    legalBasis: [
      'art. 5 ust. 2 pkt 1 uKSC',
      'art. 5 ust. 6 uKSC',
      'pkt 1.6 Q&A Ministerstwa Cyfryzacji',
    ],
    size: ['duży przedsiębiorca', 'średni przedsiębiorca'],
    deadlines: DEADLINES.importantEntity,
    annotations: ['Powiązania w grupie kapitałowej'],
  },
});

export const GROWING_FACTORY = company({
  name: 'Zakład Mechaniczny Demo sp. z o.o.',
  description: 'producent maszyn, pierwszy rok powyżej progu',
  parts: {
    A: TYPICAL_ANSWERS.A,
    B: TYPICAL_ANSWERS.B,
    C: TYPICAL_ANSWERS.C,
    E: TYPICAL_ANSWERS.E,
    F: { F1: [SECTORS.manufacturing] },
    'F2-PR': {
      'F2.PR': ['Produkcja maszyn i urządzeń, gdzie indziej niesklasyfikowana (dział 28)'],
    },
    H: {
      ...TYPICAL_ANSWERS.H,
      H4: '120',
      H5: '25 000 000',
      H6: '20 000 000',
      H12: 'Mały przedsiębiorca',
      H12a: 'Mały przedsiębiorca',
    },
    I: TYPICAL_ANSWERS.I,
    J: { J1: ['Żadna z powyższych'] },
  },
  result: {
    status: STATUS.notCovered,
    explanation:
      'Działalność jest wymieniona w załączniku do ustawy, ale podmiot nie osiąga wymaganej wielkości.',
    statuses: {
      'Produkcja maszyn i urządzeń, gdzie indziej niesklasyfikowana (dział 28)': STATUS.notCovered,
    },
    legalBasis: [
      'art. 5 ust. 1 pkt 1 uKSC',
      'art. 5 ust. 2 pkt 1 uKSC',
      'art. 5 ust. 2 pkt 2 uKSC',
      'zał. I art. 2 rozporządzenia 651/2014',
    ],
    size: ['mały przedsiębiorca'],
    deadlines: DEADLINES.none,
    annotations: ['Zasada dwóch lat obrotowych', 'Wymagania klientów'],
  },
});

export const FORMER_OPERATOR = company({
  name: 'Operator Wodny Demo S.A.',
  description: 'dotychczasowy operator usługi kluczowej',
  parts: {
    A: TYPICAL_ANSWERS.A,
    B: { ...TYPICAL_ANSWERS.B, B3: 'Tak' },
    C: TYPICAL_ANSWERS.C,
    E: TYPICAL_ANSWERS.E,
    F: { F1: [SECTORS.water] },
    F3: { 'F3.WATER': 'Tak' },
    H: { ...TYPICAL_ANSWERS.H, H4: '120', H5: '20 000 000', H6: '60 000 000' },
    I: TYPICAL_ANSWERS.I,
  },
  result: {
    status: STATUS.essential,
    explanation: 'Dotychczasowy operator usługi kluczowej jest podmiotem kluczowym',
    statuses: {
      'Czy przed 3 kwietnia 2026 r. podmiot był operatorem usługi kluczowej wyznaczonym decyzją na podstawie dotychczasowych przepisów o krajowym systemie cyberbezpieczeństwa?':
        STATUS.essential,
      'Dostarczanie wody przeznaczonej do spożycia przez ludzi': STATUS.important,
    },
    legalBasis: [
      'art. 22 ust. 1 ustawy z 23 stycznia 2026 r.',
      'art. 25 ustawy z 23 stycznia 2026 r.',
      'art. 33 ust. 4 i 6 ustawy z 23 stycznia 2026 r.',
      'art. 5 ust. 2 pkt 1 uKSC',
    ],
    size: ['średni przedsiębiorca'],
    deadlines: {
      'Wdrożenie obowiązków': '3 kwietnia 2027 r.',
      'Kary pieniężne': '3 kwietnia 2028 r.',
    },
    annotations: ['Wpis do wykazu z urzędu', 'Dotychczasowy operator usługi kluczowej'],
  },
});

export const DAIRY = company({
  name: 'Mleczarnia Demo sp. z o.o.',
  description: 'mały producent żywności uznany decyzją organu',
  parts: {
    A: TYPICAL_ANSWERS.A,
    B: {
      ...TYPICAL_ANSWERS.B,
      B1: 'Tak: decyzja organu właściwego do spraw cyberbezpieczeństwa o uznaniu za podmiot ważny (art. 7l ust. 2 pkt 2)',
      B2: '01.09.2026',
    },
    C: TYPICAL_ANSWERS.C,
    E: TYPICAL_ANSWERS.E,
    F: { F1: [SECTORS.food] },
    F3: { 'F3.FOOD': 'Tak' },
    H: { ...TYPICAL_ANSWERS.H, H4: '40', H5: '9 000 000', H6: '6 000 000' },
    I: TYPICAL_ANSWERS.I,
  },
  result: {
    status: STATUS.important,
    explanation: 'Podmiot uznany decyzją organu za podmiot ważny',
    statuses: {
      'Czy podmiot otrzymał decyzję o uznaniu go za podmiot kluczowy lub ważny?': STATUS.important,
      'Dystrybucja hurtowa żywności albo jej przemysłowa produkcja lub przetwarzanie':
        STATUS.notCovered,
    },
    legalBasis: [
      'art. 5 ust. 2 pkt 6 uKSC',
      'art. 7l ust. 2 pkt 2 uKSC',
      'art. 5 ust. 1 pkt 1 uKSC',
      'art. 5 ust. 2 pkt 1 uKSC',
      'art. 5 ust. 2 pkt 2 uKSC',
      'zał. I art. 2 rozporządzenia 651/2014',
    ],
    size: ['mały przedsiębiorca'],
    deadlines: {
      'Wpis do wykazu': '1 marca 2027 r.',
      'Wdrożenie obowiązków': '1 września 2027 r.',
      'Kary pieniężne': '3 kwietnia 2028 r.',
    },
    annotations: ['Jedna osoba do kontaktu'],
  },
});

export const CLOUD_PROVIDER = company({
  name: 'Chmura Demo Ltd',
  description: 'dostawca chmury zarządzany z innego państwa Unii Europejskiej',
  parts: {
    A: TYPICAL_ANSWERS.A,
    B: TYPICAL_ANSWERS.B,
    C: TYPICAL_ANSWERS.C,
    E: {
      E1: 'W innym państwie Unii Europejskiej',
      E2: 'Tak, przez oddział, zakład lub inną jednostkę w Polsce',
    },
    F: { F1: [SECTORS.digitalInfrastructure] },
    'F2-IC': { 'F2.IC': ['Chmura obliczeniowa (IaaS, PaaS, SaaS, NaaS)'] },
    F3: { 'F3.CLOUD': ['IaaS: infrastruktura jako usługa'] },
    G: { G1: 'W innym państwie Unii Europejskiej' },
    H: { ...TYPICAL_ANSWERS.H, H4: '3 000', H5: '900 000 000', H6: '800 000 000' },
    I: TYPICAL_ANSWERS.I,
  },
  result: {
    status: STATUS.otherMemberState,
    explanation:
      'Dostawca usług cyfrowych podlega przepisom państwa głównego miejsca prowadzenia działalności',
    statuses: { 'Chmura obliczeniowa (IaaS, PaaS, SaaS, NaaS)': STATUS.otherMemberState },
    legalBasis: [
      'art. 5a ust. 3 uKSC',
      'art. 5a ust. 4 uKSC',
      'art. 5a ust. 5 uKSC',
      'art. 5a ust. 6 uKSC',
    ],
    size: ['duży przedsiębiorca'],
    deadlines: DEADLINES.none,
    annotations: ['Działalność w kilku państwach'],
  },
});

export const SOCIAL_NETWORK = company({
  name: 'Portal Demo Inc.',
  description: 'platforma społecznościowa spoza Unii z przedstawicielem w Polsce',
  parts: {
    A: TYPICAL_ANSWERS.A,
    B: TYPICAL_ANSWERS.B,
    C: TYPICAL_ANSWERS.C,
    E: {
      E1: 'Poza Unią Europejską',
      E2: 'Tak, bez jednostki w Polsce: świadczy usługi w Polsce w ramach działalności transgranicznej',
    },
    F: { F1: [SECTORS.digitalServices] },
    'F2-CY': { 'F2.CY': ['Platforma społecznościowa'] },
    G: {
      G1: 'Poza Unią Europejską albo nie da się tego ustalić',
      G2: 'Nie da się ustalić albo poza Unią Europejską',
      G3: 'Podmiot nie ma jednostki organizacyjnej ani pracowników w Unii Europejskiej',
      G4: 'Tak, w Polsce',
    },
    H: { ...TYPICAL_ANSWERS.H, H4: '800', H5: '300 000 000', H6: '200 000 000' },
    I: TYPICAL_ANSWERS.I,
  },
  result: {
    status: STATUS.important,
    explanation: 'Dostawca usług cyfrowych spoza Unii Europejskiej wyznacza przedstawiciela',
    statuses: { 'Platforma społecznościowa': STATUS.important },
    legalBasis: ['art. 5a ust. 7 uKSC', 'art. 5a ust. 9 uKSC', 'art. 5 ust. 2 pkt 2 uKSC'],
    size: ['duży przedsiębiorca'],
    deadlines: DEADLINES.importantEntity,
    annotations: [
      'Przedstawiciel w Unii Europejskiej',
      'Działalność w kilku państwach',
      'Wymagania techniczne z rozporządzenia 2024/2690',
    ],
  },
});

export const DEFENCE_UNIT = company({
  name: 'Instytut Obronny Demo',
  description: 'jednostka wskazana decyzją Ministra Obrony Narodowej',
  parts: {
    A: {
      A1: 'Jednostka podległa Ministrowi Obrony Narodowej lub przez niego nadzorowana',
      A2: 'Tak, jako podmiot kluczowy',
    },
  },
  result: {
    status: STATUS.essential,
    explanation: 'Jednostka wskazana decyzją Ministra Obrony Narodowej',
    statuses: {
      'Czy Minister Obrony Narodowej wskazał podmiot decyzją jako podmiot kluczowy lub ważny?':
        STATUS.essential,
    },
    legalBasis: ['art. 5 ust. 11 uKSC'],
    size: [],
    deadlines: { 'Kary pieniężne': '3 kwietnia 2028 r.' },
    annotations: [],
  },
});

export const SPECIAL_SERVICE = company({
  name: 'Służba Demo',
  description: 'służba specjalna wyłączona z ustawy',
  parts: {
    A: {
      A1: 'Służba specjalna w rozumieniu art. 11 ustawy o Agencji Bezpieczeństwa Wewnętrznego oraz Agencji Wywiadu',
    },
  },
  result: {
    status: STATUS.notCovered,
    explanation: 'Ustawa nie obejmuje służb specjalnych.',
    statuses: {},
    legalBasis: ['art. 5 ust. 10 uKSC'],
    size: [],
    deadlines: DEADLINES.none,
    annotations: [],
  },
});

export const UNCERTAIN_WATERWORKS = company({
  name: 'Zakład Wodny Demo',
  description: 'mały dostawca wody, który nie wie, czy jest przedsiębiorcą',
  parts: {
    A: TYPICAL_ANSWERS.A,
    B: TYPICAL_ANSWERS.B,
    C: { C1: 'Nie wiem', C2: 'Nie' },
    E: TYPICAL_ANSWERS.E,
    F: { F1: [SECTORS.water] },
    F3: { 'F3.WATER': 'Tak' },
    H: { ...TYPICAL_ANSWERS.H, H4: '30', H5: '3 000 000', H6: '2 000 000' },
    I: TYPICAL_ANSWERS.I,
  },
  result: {
    status: STATUS.undetermined,
    explanation: 'Podmiot niebędący przedsiębiorcą, wskazany w załączniku nr 1',
    statuses: { 'Dostarczanie wody przeznaczonej do spożycia przez ludzi': STATUS.undetermined },
    legalBasis: [
      'art. 5 ust. 1 pkt 1 uKSC',
      'art. 5 ust. 2 pkt 1 uKSC',
      'art. 5 ust. 2 pkt 2 uKSC',
      'zał. I art. 2 rozporządzenia 651/2014',
      'art. 5 ust. 1 pkt 4 lit. g uKSC',
    ],
    size: ['mały przedsiębiorca'],
    deadlines: DEADLINES.none,
    annotations: [],
  },
});
