import { expect, test } from '@playwright/test';
import { OPTIONEN, type Option, buchstaben, ergebnis, erwarteTabelle, oeffnen, option, eingeben, zahlen } from './hilfen';

test.beforeEach(async ({ page }) => oeffnen(page));

// Vorgabe: Umlaute, ß, Leer- und Sonderzeichen zählen in jeder Option als 0.
const nullZeichen = [
  { name: 'Umlaute und ß', wort: 'äöüß' },
  { name: 'Akzente', wort: 'éàñ' },
  { name: 'Satzzeichen', wort: '!?-.' },
  { name: 'andere Schriften', wort: 'яж' },
];
for (const { name, wort } of nullZeichen) {
  test(`${name} zählen in jeder Option als 0`, async ({ page }) => {
    await eingeben(page, wort);
    for (const o of OPTIONEN) {
      await option(page, o).check();
      await erwarteTabelle(page, [...wort], [...wort].map(() => 0));
    }
  });
}

test('ein Leerzeichen zählt als 0 und macht das Produkt zu 0', async ({ page }) => {
  await eingeben(page, 'a b');
  await expect(zahlen(page)).toHaveText(['1', '0', '2']);
  await expect(ergebnis(page, 'Addition')).toHaveText('1 + 0 + 2 = 3');
  await expect(ergebnis(page, 'Multiplikation')).toHaveText('1 * 0 * 2 = 0');
});

test('HTML wird als Text behandelt', async ({ page }) => {
  await eingeben(page, '<b>x</b>');
  await erwarteTabelle(page, [...'<b>x</b>'], [0, 2, 0, 24, 0, 0, 2, 0]);
});

test('geschweifte Klammern werden als Text behandelt', async ({ page }) => {
  await eingeben(page, '{{1}}');
  await erwarteTabelle(page, [...'{{1}}'], [0, 0, 1, 0, 0]);
});

test('ein Emoji bleibt ein Zeichen', async ({ page }) => {
  await eingeben(page, '😀');
  await expect(buchstaben(page)).toHaveText(['😀']);
  await expect(zahlen(page)).toHaveText(['0']);
});

test('ein Wort mit 300 Zeichen wird vollständig berechnet', async ({ page }) => {
  await eingeben(page, 'b'.repeat(300));
  await expect(zahlen(page)).toHaveCount(300);
  await expect(ergebnis(page, 'Addition')).toContainText('= 600 ');
});

// Vorgabe: Division durch 0 zeigt Infinity.
const durchNull: { wort: string; o: Option; text: string }[] = [
  { wort: 'ba', o: '0 - 25', text: '1 / 0 = Infinity' },
  { wort: 'az', o: '25 - 0', text: '25 / 0 = Infinity' },
  { wort: 'a!', o: '1 - 26', text: '1 / 0 = Infinity' },
  { wort: '!?', o: '1 - 26', text: '0 / 0 = Infinity' },
  { wort: 'aa', o: '0 - 25', text: '0 / 0 = Infinity' },
];
for (const { wort, o, text } of durchNull) {
  test(`Division durch 0 zeigt Infinity: ${wort} mit ${o}`, async ({ page }) => {
    await option(page, o).check();
    await eingeben(page, wort);
    await expect(ergebnis(page, 'Division')).toHaveText(text);
  });
}

test('0 geteilt durch eine Zahl ist 0', async ({ page }) => {
  await option(page, '0 - 25').check();
  await eingeben(page, 'ab');
  await expect(ergebnis(page, 'Division')).toHaveText('0 / 1 = 0');
});
