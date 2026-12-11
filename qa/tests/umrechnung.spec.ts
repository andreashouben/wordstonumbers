import { expect, test } from '@playwright/test';
import { ALPHABET, OPTIONEN, type Option, eingabe, ergebnis, erwarteTabelle, oeffnen, option, eingeben } from './hilfen';

const wertVon: Record<Option, (index: number) => number> = {
  '1 - 26': (i) => i + 1,
  '0 - 25': (i) => i,
  '26 - 1': (i) => 26 - i,
  '25 - 0': (i) => 25 - i,
};

test.beforeEach(async ({ page }) => oeffnen(page));

for (const name of OPTIONEN) {
  test(`Option ${name} rechnet alle 26 Buchstaben richtig um`, async ({ page }) => {
    await option(page, name).check();
    await eingeben(page, ALPHABET);
    const zeichen = [...ALPHABET];
    await erwarteTabelle(page, zeichen, zeichen.map((_, i) => wertVon[name](i)));
  });
}

for (const wort of ['hallo', 'HALLO', 'HaLLo']) {
  test(`Groß- und Kleinschreibung ist egal: ${wort}`, async ({ page }) => {
    await eingeben(page, wort);
    await erwarteTabelle(page, ['h', 'a', 'l', 'l', 'o'], [8, 1, 12, 12, 15]);
  });
}

test('Ziffern behalten in jeder Option ihren Wert', async ({ page }) => {
  await eingeben(page, '0129');
  for (const name of OPTIONEN) {
    await option(page, name).check();
    await erwarteTabelle(page, ['0', '1', '2', '9'], [0, 1, 2, 9]);
  }
});

test('alle vier Rechenarten stimmen', async ({ page }) => {
  await eingeben(page, 'xdb'); // 24, 4, 2
  await expect(ergebnis(page, 'Addition')).toHaveText('24 + 4 + 2 = 30 (QS: 3 + 0 = 3)');
  await expect(ergebnis(page, 'Subtraktion')).toHaveText('24 - 4 - 2 = 18');
  await expect(ergebnis(page, 'Multiplikation')).toHaveText('24 * 4 * 2 = 192');
  await expect(ergebnis(page, 'Division')).toHaveText('24 / 4 / 2 = 3');
});

test('ein einzelner Buchstabe ist sein eigenes Ergebnis', async ({ page }) => {
  await eingeben(page, 'e');
  for (const art of ['Addition', 'Subtraktion', 'Multiplikation', 'Division'] as const) {
    await expect(ergebnis(page, art)).toHaveText('5 = 5');
  }
});

test('Subtraktion kann negativ werden', async ({ page }) => {
  await eingeben(page, 'ab');
  await expect(ergebnis(page, 'Subtraktion')).toHaveText('1 - 2 = -1');
});

test('Division kann Nachkommastellen haben', async ({ page }) => {
  await eingeben(page, 'ad');
  await expect(ergebnis(page, 'Division')).toHaveText('1 / 4 = 0.25');
});

test('große Produkte sind exakt', async ({ page }) => {
  await eingeben(page, 'z'.repeat(12));
  const erwartet = 26n ** 12n;
  await expect(ergebnis(page, 'Multiplikation')).toHaveText(new RegExp(`= ${erwartet}$`));
});

const quersummen = [
  { wort: 'i', text: '9 = 9', fall: 'einstellige Summe hat keine Quersumme' },
  { wort: 'j', text: '10 = 10 (QS: 1 + 0 = 1)', fall: 'kleinste zweistellige Summe' },
  { wort: 'r', text: '18 = 18 (QS: 1 + 8 = 9)', fall: 'Quersumme 9 ist fertig' },
  { wort: 's', text: '19 = 19 (Iter. QS: 1 + 9 = 10; 1 + 0 = 1)', fall: 'Quersumme 10 wird weitergerechnet' },
  { wort: 'hallo', text: '8 + 1 + 12 + 12 + 15 = 48 (Iter. QS: 4 + 8 = 12; 1 + 2 = 3)', fall: 'Quersumme 12 wird weitergerechnet' },
];
for (const { wort, text, fall } of quersummen) {
  test(`Quersumme: ${fall}`, async ({ page }) => {
    await eingeben(page, wort);
    await expect(eingabe(page)).toHaveValue(wort);
    await expect(ergebnis(page, 'Addition')).toHaveText(text);
  });
}
