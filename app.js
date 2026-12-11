// @ts-check
import { add, divide, letterToNumber, multiply, splitLetters, subtract } from './calc.js';

const $ = (/** @type {string} */ id) => /** @type {HTMLElement} */ (document.getElementById(id));

const field = /** @type {HTMLInputElement} */ ($('word'));
const modes = $('modes');

field.addEventListener('input', () => {
    lowercaseField();
    render();
});
modes.addEventListener('change', render);
render();

function lowercaseField() {
    const lower = field.value.toLowerCase();
    if (field.value !== lower) {
        const caret = field.selectionStart;
        field.value = lower;
        field.setSelectionRange(caret, caret);
    }
}

function render() {
    const word = field.value.toLowerCase();
    $('results').hidden = word === '';
    if (word === '') {
        return;
    }

    const checked = /** @type {HTMLInputElement} */ (modes.querySelector(':checked'));
    const letters = splitLetters(word);
    const numbers = letters.map(letter => letterToNumber(letter, checked.value));

    fillRow('letters', 'th', letters);
    fillRow('numbers', 'td', numbers);
    $('add').textContent = add(numbers);
    $('sub').textContent = subtract(numbers);
    $('mul').textContent = multiply(numbers);
    $('div').textContent = divide(numbers);
}

/**
 * @param {string} id
 * @param {'th' | 'td'} tag
 * @param {(string | number)[]} values
 */
function fillRow(id, tag, values) {
    $(id).replaceChildren(...values.map(value => {
        const cell = document.createElement(tag);
        cell.textContent = String(value);
        return cell;
    }));
}
