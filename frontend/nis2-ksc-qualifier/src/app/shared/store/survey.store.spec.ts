import { TestBed } from '@angular/core/testing';
import { assess } from 'nis2-ksc-rules-engine';
import { TODAY, example, filledStore, withoutPart } from '../../../testing/examples.utils';

const { answers: waterworks } = example('WATERWORKS');
const { answers: cybersecurity } = example('CYBERSECURITY');

describe('magazyn odpowiedzi', () => {
  it('dzieli działalność na sektory, rodzaje w sektorze i pytania kontrolne', () => {
    const { parts } = filledStore({ ...cybersecurity, F1: ['WO', 'ICT'] });

    expect(parts().filter(({ block }) => block.id === 'F')).toMatchObject([
      { id: 'F', title: 'Sektory' },
      { id: 'F2-ICT', title: 'Zarządzanie usługami ICT' },
      { id: 'F3', title: 'Pytania kontrolne' },
    ]);
  });

  it('udostępnia części do pierwszej nieuzupełnionej włącznie', () => {
    const store = filledStore(withoutPart(waterworks, 'C'));

    expect(store.firstIncomplete()?.id).toBe('C');
    expect(store.isAvailable('B')).toBe(true);
    expect(store.isAvailable('C')).toBe(true);
    expect(store.isAvailable('D')).toBe(false);
    expect(store.complete()).toBe(false);
  });

  it('zmiana dnia bilansowego usuwa kurs euro z poprzedniego dnia', () => {
    const store = filledStore(cybersecurity);
    const { H3: balanceDate, H7: euroRate } = store.form['H'];
    expect(euroRate().value()).toBe(4.3);

    balanceDate().value.set('2025-06-30');
    TestBed.tick();
    expect(euroRate().value()).toBe('');
  });

  it('poprawioną przez reguły odpowiedź blokuje, a do oceny wysyła podaną', () => {
    const store = filledStore({ ...waterworks, C2: 'STATE', D1: 'PUBLIC_AUTHORITY' });

    expect(store.form['C']['C1']().disabled()).toBe(true);
    expect(store.state().answers['C1']).toBe('NO');
    expect(store.answersToAssess()['C1']).toBe('YES');
  });

  it('nie wysyła odpowiedzi na pytania, które przestały być widoczne', () => {
    const store = filledStore(waterworks);
    expect(store.answersToAssess()).toHaveProperty('D4');

    store.form['C']['C2']().value.set('NO');
    expect(store.answersToAssess()).not.toHaveProperty('D4');
  });

  it('zmiana odpowiedzi usuwa wcześniejszy wynik', () => {
    const store = filledStore(waterworks);
    store.report.set(assess(waterworks, TODAY).report);
    expect(store.report()).not.toBeNull();

    store.form['H']['H4']().value.set(20);
    expect(store.report()).toBeNull();
  });

  it('po wyczyszczeniu wraca do stanu początkowego', () => {
    const store = filledStore(waterworks);
    store.form().markAsDirty();
    store.clear();

    expect(store.started()).toBe(false);
    expect(store.firstIncomplete()?.id).toBe('S');
    expect(Object.values(store.answersToAssess()).some(Boolean)).toBe(false);
  });
});
