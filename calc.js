// @ts-check

/** Wandelt die Position im Alphabet (a = 0 … z = 25) in den Wert der Option um.
 * @type {Record<string, (index: number) => number>} */
const modes = {
    A1: index => index + 1,
    A0: index => index,
    A26: index => 26 - index,
    A25: index => 25 - index
};

const segmenter = new Intl.Segmenter('de');

/** Zerlegt in sichtbare Zeichen, damit auch zusammengesetzte Emojis ganz bleiben.
 * @param {string} word */
export function splitLetters(word) {
    return Array.from(segmenter.segment(word), part => part.segment);
}

/** Ziffern behalten ihren Wert, alles außer a - z zählt als 0.
 * @param {string} letter
 * @param {string} mode */
export function letterToNumber(letter, mode) {
    if (/^\d/.test(letter)) {
        return Number(letter[0]);
    }
    const index = letter.charCodeAt(0) - 97;
    return index >= 0 && index < 26 ? modes[mode](index) : 0;
}

/** @param {number[]} numbers */
export function add(numbers) {
    const sum = numbers.reduce((a, b) => a + b, 0);
    return `${numbers.join(' + ')} = ${sum}${crossfoot(sum)}`;
}

/** @param {number[]} numbers */
export function subtract(numbers) {
    return `${numbers.join(' - ')} = ${numbers.reduce((a, b) => a - b)}`;
}

/** @param {number[]} numbers */
export function multiply(numbers) {
    // BigInt, weil große Produkte als number ungenau werden
    const product = numbers.reduce((a, b) => a * BigInt(b), 1n);
    return `${numbers.join(' * ')} = ${product}`;
}

/** @param {number[]} numbers */
export function divide(numbers) {
    // auch 0 / 0 soll Infinity ergeben, nicht NaN
    const quotient = numbers.slice(1).includes(0) ? Infinity : numbers.reduce((a, b) => a / b);
    return `${numbers.join(' / ')} = ${quotient}`;
}

/** Bildet die Quersumme, bis sie einstellig ist.
 * @param {number} sum */
function crossfoot(sum) {
    const steps = [];
    while (sum >= 10) {
        const digits = Array.from(String(sum), Number);
        sum = digits.reduce((a, b) => a + b);
        steps.push(`${digits.join(' + ')} = ${sum}`);
    }
    if (steps.length === 0) {
        return '';
    }
    return ` (${steps.length === 1 ? 'QS' : 'Iter. QS'}: ${steps.join('; ')})`;
}
