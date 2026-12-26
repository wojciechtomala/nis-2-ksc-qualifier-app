import { SECTORS } from '@shared/constants/sectors.constants';
import { BANK, MACHINE_FACTORY } from '@shared/data/companies/enterprises.data';
import { SOCIAL_NETWORK } from '@shared/data/companies/special-cases.data';
import { expect, test } from '@shared/fixtures/app.fixture';

const SECTOR_NAMES = {
  energy: 'Energia',
  manufacturing: 'Produkcja',
};

const DEPENDENT_QUESTIONS = [
  {
    part: 'A',
    question: 'A1',
    revealing: 'Jednostka podległa Ministrowi Obrony Narodowej lub przez niego nadzorowana',
    hiding: 'Żadna z powyższych',
    dependent: ['A2'],
  },
  {
    part: 'B',
    question: 'B1',
    revealing:
      'Tak: decyzja ministra właściwego do spraw informatyzacji o uznaniu państwowej osoby prawnej za podmiot kluczowy (art. 7m)',
    hiding: 'Nie',
    dependent: ['B2'],
  },
  {
    part: 'E',
    question: 'E1',
    revealing: 'Poza Unią Europejską',
    hiding: 'W Polsce',
    dependent: ['E2'],
  },
  {
    part: 'H',
    question: 'H1',
    revealing: 'Tak',
    hiding: 'Nie',
    dependent: ['H8a', 'H8b', 'H8c', 'H9', 'H10'],
  },
  {
    part: 'H',
    question: 'H2',
    revealing: 'Złoty (PLN)',
    hiding: 'Euro (EUR)',
    dependent: ['H7'],
  },
  {
    part: 'I',
    question: 'I2',
    revealing: 'Od późniejszego dnia',
    hiding: 'Najpóźniej od 3 kwietnia 2026 r.',
    dependent: ['I3'],
  },
];

test.describe('Pytania zależne od wcześniejszych odpowiedzi', () => {
  for (const { dependent, hiding, part, question, revealing } of DEPENDENT_QUESTIONS) {
    test(`odpowiedź „${revealing}” w pytaniu ${question} odsłania ${dependent.join(', ')}`, async ({
      assessmentFlow,
      surveyPage,
    }) => {
      await assessmentFlow.openPart(part, MACHINE_FACTORY);

      await surveyPage.answer({ [question]: revealing });
      for (const key of dependent) await expect(surveyPage.question(key).root).toBeVisible();

      await surveyPage.answer({ [question]: hiding });
      for (const key of dependent) await expect(surveyPage.question(key).root).toBeHidden();
    });
  }

  test('każdy wybrany sektor ma osobną listę rodzajów działalności', async ({
    assessmentFlow,
    steps,
    surveyPage,
  }) => {
    await assessmentFlow.openPart('F', MACHINE_FACTORY);

    await surveyPage.answer({ F1: [SECTORS.energy, SECTORS.manufacturing] });
    await surveyPage.next();

    await surveyPage.waitForPart('F2-EN');
    await expect(steps.parts).toHaveText([
      'Sektory',
      SECTOR_NAMES.energy,
      SECTOR_NAMES.manufacturing,
    ]);
  });

  test('każda działalność energetyczna ma własne pytanie o koncesję', async ({
    assessmentFlow,
    surveyPage,
  }) => {
    const activities = {
      'F3.CONCESSION.Z1.EN.6': 'Wytwarzanie energii elektrycznej',
      'F3.CONCESSION.Z1.EN.15': 'Wytwarzanie ciepła',
    };
    await assessmentFlow.openPart('F', MACHINE_FACTORY);
    await surveyPage.answer({ F1: [SECTORS.energy] });
    await surveyPage.next();

    await surveyPage.answer({ 'F2.EN': Object.values(activities) });
    await surveyPage.next();

    await surveyPage.waitForPart('F3');
    for (const [key, activity] of Object.entries(activities)) {
      await expect(surveyPage.question(key).root).toContainText(`Dotyczy: ${activity}`);
    }
  });

  test('pytania o główne miejsce prowadzenia działalności pojawiają się po kolei', async ({
    assessmentFlow,
    surveyPage,
  }) => {
    const answers = Object.entries(SOCIAL_NETWORK.parts['G'] ?? {});
    await assessmentFlow.openPart('G', SOCIAL_NETWORK);

    for (const [index, [key, answer]] of answers.entries()) {
      await expect(surveyPage.questions).toHaveCount(index + 1);
      await surveyPage.answer({ [key]: answer });
    }

    await expect(surveyPage.questions).toHaveCount(answers.length);
  });

  test('inna kategoria wielkości w poprzednim roku wymaga dodatkowej odpowiedzi', async ({
    assessmentFlow,
    surveyPage,
  }) => {
    const { root: previousData } = surveyPage.question('H12a');
    await assessmentFlow.openPart('H', MACHINE_FACTORY);
    await surveyPage.answer(MACHINE_FACTORY.parts['H'] ?? {});
    await expect(surveyPage.question('H12').root).toContainText(
      'Kategoria obliczona z podanych danych: średni przedsiębiorca',
    );
    await expect(previousData).toBeHidden();

    await surveyPage.answer({ H12: 'Mały przedsiębiorca' });

    await expect(previousData).toBeVisible();
  });

  test('zmiana sektora usuwa pytania poprzedniego sektora', async ({
    assessmentFlow,
    steps,
    surveyPage,
  }) => {
    await assessmentFlow.openPart('H', BANK);
    await steps.step('Działalność').click();

    await surveyPage.question('F1').option(SECTORS.none).check();
    await surveyPage.next();

    await surveyPage.waitForPart('I');
    await expect(steps.step('Wielkość i grupa kapitałowa')).toContainText('nie dotyczy');
  });
});
