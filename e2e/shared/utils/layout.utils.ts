import type { Page } from '@playwright/test';

export function hiddenWidth(page: Page): Promise<number> {
  return page.evaluate(() => {
    const sheets = document.querySelectorAll('html, main :is(article, form, section)');
    return Math.max(...[...sheets].map((sheet) => sheet.scrollWidth - sheet.clientWidth));
  });
}
