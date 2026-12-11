import { expect, test } from '@playwright/test';
import { OPTIONEN, eingabe, ergebnis, erwarteTabelle, oeffnen, option, eingeben } from './hilfen';

test.beforeEach(async ({ page }) => oeffnen(page));

test('zu Beginn ist das Feld leer, 1 - 26 gewählt und kein Ergebnis zu sehen', async ({ page }) => {
  await expect(page).toHaveTitle('Buchstaben in Zahlen umwandeln');
  await expect(page.getByRole('heading', { name: 'Buchstaben in Zahlen umwandeln' })).toBeVisible();
  await expect(eingabe(page)).toHaveValue('');
  await expect(option(page, '1 - 26')).toBeChecked();
  await expect(page.getByText('Addition:')).toBeHidden();
});

test('das Ergebnis wächst beim Tippen mit', async ({ page }) => {
  await eingabe(page).press('a');
  await erwarteTabelle(page, ['a'], [1]);
  await eingabe(page).press('b');
  await erwarteTabelle(page, ['a', 'b'], [1, 2]);
});

test('Löschen aktualisiert das Ergebnis und blendet es am Ende aus', async ({ page }) => {
  await eingeben(page, 'ab');
  await eingabe(page).press('Backspace');
  await erwarteTabelle(page, ['a'], [1]);
  await eingabe(page).press('Backspace');
  await expect(page.getByText('Addition:')).toBeHidden();
});

test('Einfügen per Tastatur berechnet das Ergebnis', async ({ page }) => {
  await eingeben(page, 'abc');
  await eingabe(page).press('ControlOrMeta+a');
  await eingabe(page).press('ControlOrMeta+x');
  await expect(eingabe(page)).toHaveValue('');
  await eingabe(page).press('ControlOrMeta+v');
  await expect(eingabe(page)).toHaveValue('abc');
  await erwarteTabelle(page, ['a', 'b', 'c'], [1, 2, 3]);
});

test('Ersetzen ohne Tastatur lässt kein altes Ergebnis stehen', async ({ page }) => {
  await eingeben(page, 'ab');
  await erwarteTabelle(page, ['a', 'b'], [1, 2]);
  await eingeben(page, 'xyz');
  await erwarteTabelle(page, ['x', 'y', 'z'], [24, 25, 26]);
});

test('ein Optionswechsel rechnet das Wort sofort neu', async ({ page }) => {
  await eingeben(page, 'ab');
  const erwartet = [[1, 2], [0, 1], [26, 25], [25, 24]];
  for (const [i, name] of OPTIONEN.entries()) {
    await option(page, name).check();
    await erwarteTabelle(page, ['a', 'b'], erwartet[i]);
  }
});

test('es ist immer nur eine Option gewählt', async ({ page }) => {
  await option(page, '26 - 1').check();
  await expect(page.getByRole('radio', { checked: true })).toHaveCount(1);
});

test('Optionen lassen sich mit den Pfeiltasten wechseln', async ({ page }) => {
  await eingeben(page, 'ab');
  await option(page, '1 - 26').focus();
  await page.keyboard.press('ArrowRight');
  await expect(option(page, '0 - 25')).toBeChecked();
  await erwarteTabelle(page, ['a', 'b'], [0, 1]);
});

test('Tab führt vom Eingabefeld zu den Optionen', async ({ page }) => {
  await eingabe(page).focus();
  await page.keyboard.press('Tab');
  await expect(option(page, '1 - 26')).toBeFocused();
});

test('Enter lässt Wort und Ergebnis stehen', async ({ page }) => {
  await eingeben(page, 'ab');
  await eingabe(page).press('Enter');
  await expect(eingabe(page)).toHaveValue('ab');
  await expect(ergebnis(page, 'Addition')).toHaveText('1 + 2 = 3');
});

test('Neuladen setzt alles zurück', async ({ page }) => {
  await eingeben(page, 'ab');
  await option(page, '25 - 0').check();
  await page.reload();
  await expect(eingabe(page)).toHaveValue('');
  await expect(option(page, '1 - 26')).toBeChecked();
});

test('ein Klick auf den Text neben der Option wählt sie aus', async ({ page }) => {
  await page.getByText('0 - 25', { exact: true }).click();
  await expect(option(page, '0 - 25')).toBeChecked();
});

test('Barrierefreiheit: die Seite ist als deutsch ausgezeichnet', async ({ page }) => {
  await expect(page.locator('html')).toHaveAttribute('lang', /^de/);
});

test('alle Stylesheets werden geladen', async ({ page }) => {
  const abgelehnt: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error' && m.text().includes('Refused to apply style')) abgelehnt.push(m.text());
  });
  await page.reload();
  await expect(eingabe(page)).toBeVisible();
  expect(abgelehnt).toEqual([]);
});
