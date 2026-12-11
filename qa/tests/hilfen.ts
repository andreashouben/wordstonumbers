import { expect, type Page } from '@playwright/test';

export const OPTIONEN = ['1 - 26', '0 - 25', '26 - 1', '25 - 0'] as const;
export type Option = (typeof OPTIONEN)[number];
export type Rechenart = 'Addition' | 'Subtraktion' | 'Multiplikation' | 'Division';

export const ALPHABET = 'abcdefghijklmnopqrstuvwxyz';

export const eingabe = (page: Page) => page.getByPlaceholder('Bitte ein Wort eingeben');

export const option = (page: Page, name: Option) => page.getByRole('radio', { name, exact: true });

export const buchstaben = (page: Page) => page.getByRole('columnheader');
export const zahlen = (page: Page) => page.getByRole('cell');

// Ein <output> hat die Rolle „status“, seinen Namen bekommt es über aria-labelledby.
export const ergebnis = (page: Page, art: Rechenart) => page.getByRole('status', { name: art });

export async function oeffnen(page: Page) {
  await page.goto('/');
  await expect(eingabe(page)).toBeVisible();
}

export async function eingeben(page: Page, wort: string) {
  await eingabe(page).fill(wort);
}

export async function erwarteTabelle(page: Page, zeichen: string[], werte: number[]) {
  await expect(buchstaben(page)).toHaveText(zeichen);
  await expect(zahlen(page)).toHaveText(werte.map(String));
}
