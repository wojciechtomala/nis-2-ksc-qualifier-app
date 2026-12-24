import { Nis2EquivalentPipe } from './nis2-equivalent.pipe';

const pipe = new Nis2EquivalentPipe();

describe('odpowiednik w dyrektywie NIS 2', () => {
  it('podaje przepis i regułę', () => {
    expect(pipe.transform({ article: 'art. 3 ust. 1 lit. a', plus: false, rule: 'R-K-1' })).toBe(
      'Dyrektywa NIS 2: art. 3 ust. 1 lit. a (R-K-1).',
    );
  });

  it('zaznacza rozszerzenie krajowe', () => {
    expect(pipe.transform({ plus: true })).toContain('Rozszerzenie krajowe');
  });
});
