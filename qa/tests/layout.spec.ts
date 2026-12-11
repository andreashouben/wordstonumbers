import { type Page, expect, test } from '@playwright/test';
import { ALPHABET, buchstaben, eingabe, oeffnen, eingeben, zahlen } from './hilfen';

const GROESSEN = [
  { name: 'mobil', width: 375, height: 667 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1280, height: 800 },
];

async function erwarteKeinSeitlichesSchieben(page: Page) {
  const { inhalt, fenster } = await page.evaluate(() => ({
    inhalt: document.documentElement.scrollWidth,
    fenster: document.documentElement.clientWidth,
  }));
  expect(inhalt, 'Breite des Inhalts').toBeLessThanOrEqual(fenster);
}

for (const { name, width, height } of GROESSEN) {
  test.describe(`${name} (${width} px)`, () => {
    test.use({ viewport: { width, height } });
    test.beforeEach(async ({ page }) => oeffnen(page));

    test('leere Seite sieht aus wie die Referenz', async ({ page }) => {
      await expect(page).toHaveScreenshot(`${name}-leer.png`, { fullPage: true });
    });

    test('Eingabefeld mit Fokus sieht aus wie die Referenz', async ({ page }) => {
      await eingabe(page).focus();
      await expect(page).toHaveScreenshot(`${name}-fokus.png`, { fullPage: true });
    });

    test('kurzes Wort sieht aus wie die Referenz', async ({ page }) => {
      await eingeben(page, 'hallo');
      await expect(zahlen(page)).toHaveCount(5);
      await eingabe(page).blur();
      await expect(page).toHaveScreenshot(`${name}-wort.png`, { fullPage: true });
    });

    for (const [was, wort] of [['Alphabet', ALPHABET], ['Wort mit 100 Zeichen', 'z'.repeat(100)]]) {
      test(`${was} passt auf den Bildschirm`, async ({ page }) => {
        await eingeben(page, wort);
        await expect(zahlen(page)).toHaveCount(wort.length);
        await erwarteKeinSeitlichesSchieben(page);
      });
    }

    test('jede Zahl steht unter ihrem Buchstaben', async ({ page }) => {
      await eingeben(page, ALPHABET);
      await expect(buchstaben(page)).toHaveCount(26);
      await expect(zahlen(page)).toHaveCount(26);
      const rahmen = (elemente: Element[]) =>
        elemente.map((e) => e.getBoundingClientRect().toJSON() as DOMRect);
      const b26 = await buchstaben(page).evaluateAll(rahmen);
      const z26 = await zahlen(page).evaluateAll(rahmen);
      for (let i = 0; i < 26; i++) {
        const b = b26[i];
        const z = z26[i];
        const versatz = Math.abs(b.x + b.width / 2 - (z.x + z.width / 2));
        const abstand = z.y - (b.y + b.height);
        expect.soft(versatz, `seitlicher Versatz bei ${ALPHABET[i]}`).toBeLessThanOrEqual(3);
        expect.soft(abstand, `Abstand nach unten bei ${ALPHABET[i]}`).toBeGreaterThanOrEqual(-1);
        expect.soft(abstand, `Abstand nach unten bei ${ALPHABET[i]}`).toBeLessThan(b.height);
      }
    });
  });
}
