import type { Locator, Page } from '@playwright/test';

export class StepsComponent {
  readonly root: Locator;
  readonly current: Locator;
  readonly currentName: Locator;
  readonly disabled: Locator;
  readonly dontKnowCount: Locator;
  readonly parts: Locator;
  readonly progress: Locator;
  readonly skipped: Locator;

  constructor(page: Page) {
    this.root = page.getByRole('navigation', { name: 'Części formularza' });
    this.current = this.root.locator('[aria-current="step"]');
    this.currentName = this.root.locator('.steps-current-name');
    this.disabled = this.root.getByRole('button', { disabled: true });
    this.dontKnowCount = this.root.getByText('Odpowiedzi „nie wiem” w pytaniach o status');
    this.parts = this.root.getByRole('listitem').getByRole('listitem');
    this.progress = this.root.getByRole('progressbar', { name: 'Postęp wypełniania formularza' });
    this.skipped = this.root.getByRole('button').filter({ hasText: 'nie dotyczy' });
  }

  step(name: string): Locator {
    return this.root.getByRole('button', { name });
  }
}
