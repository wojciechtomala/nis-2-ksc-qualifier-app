import { formatNumber, parseNumber } from './numbers.utils';

describe('zapis liczb', () => {
  it.each([
    ['1234', 1234],
    ['12 900 000', 12900000],
    ['12\u00a0900\u00a0000,5', 12900000.5],
    ['4,2267', 4.2267],
    ['4.2267', 4.2267],
    [' 20 ', 20],
    ['7,', 7],
  ])('odczytuje „%s” jako liczbę', (text, value) => {
    expect(parseNumber(text)).toBe(value);
  });

  it.each(['', 'abc', '-5', '1e6', '1,2,3', '12.900.000', '0x10'])(
    'zostawia „%s” jako tekst do poprawienia',
    (text) => {
      expect(parseNumber(text)).toBe(text);
    },
  );

  it('to, co pokazuje, potrafi odczytać z powrotem', () => {
    for (const value of [0, 9999, 10000, 12900000.5, 4.2267]) {
      expect(parseNumber(formatNumber(value))).toBe(value);
    }
  });
});
