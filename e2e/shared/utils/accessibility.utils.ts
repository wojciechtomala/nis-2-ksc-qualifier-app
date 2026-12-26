import { AxeBuilder } from '@axe-core/playwright';
import type { Page } from '@playwright/test';

const WCAG_LEVELS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

export async function accessibilityProblems(page: Page, ignored = ''): Promise<string[]> {
  const scan = new AxeBuilder({ page }).withTags(WCAG_LEVELS);
  if (ignored) scan.exclude(ignored);
  const { violations } = await scan.analyze();
  return violations.flatMap(({ help, nodes }) =>
    nodes.map(({ target }) => `${help}: ${target.join(' ')}`),
  );
}
