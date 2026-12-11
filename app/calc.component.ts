import {Component} from '@angular/core';
import * as _ from 'lodash';

// TypeScript 2.0 kennt BigInt noch nicht
declare const BigInt: any;

const diff0 = 97;
const diff1 = 96;
const modes = {
    A0: 97,
    A1: 96,
    A26: 123,
    A25: 122
};
const templateUrl = require('./calc.template.html');
const styles = require('./calc.style.scss');

@Component({
    selector: 'my-app',
    //moduleId: module.id,
    templateUrl: templateUrl,
    styles: [styles]
})
export class CalcComponent {
    word = '';
    mode = 'A1';
    wordAsArray = [];
    wordsAsNumbers = [];
    add = '';
    sub = '';
    mul = '';
    div = '';

    onInput(field: HTMLInputElement) {
        const lower = field.value.toLowerCase();
        if (field.value !== lower) {
            const caret = field.selectionStart;
            field.value = lower;
            field.setSelectionRange(caret, caret);
        }
        this.word = lower;
        this.calculate();
    }

    calculate() {
        // anders als split('') lässt toArray Emojis ganz
        this.wordAsArray = _.toArray<string>(this.word);
        this.wordsAsNumbers =
            _.map(this.wordAsArray, (char) => {
                return this.calcNumber(char, this.mode);
            });
        if (this.word.length > 0) {
            this.add = _.join(this.wordsAsNumbers, ' + ') +
                ` = ${_.sum(this.wordsAsNumbers)}${this.iteratedCrossfoot(this.wordsAsNumbers)}`;
            this.sub = _.join(this.wordsAsNumbers, ' - ') + ` = ${this.subtract(this.wordsAsNumbers)}`;
            this.mul = _.join(this.wordsAsNumbers, ' * ') + ` = ${this.multiply(this.wordsAsNumbers)}`;
            this.div = _.join(this.wordsAsNumbers, ' / ') + ` = ${this.divide(this.wordsAsNumbers)}`;
        }
    };

    multiply(collection: number[]) {
        // BigInt, weil große Produkte als number ungenau werden
        return _.reduce(collection, (product: any, n) => {
            return product * BigInt(n);
        }, BigInt(1)).toString();
    };

    subtract(collection: number[]) {
        return _.reduce(_.tail(collection), (sum, n) => {
            return sum - n;
        }, _.head(collection));
    }

    divide(collection: number[]) {
        if (_.includes(_.tail(collection), 0)) {
            return Infinity;
        }
        return _.reduce(_.tail(collection), (sum, n) => {
            return sum / n;
        }, _.head(collection));
    }

    iteratedCrossfoot(collection: number[]) {
        let sum = _.sum(collection);
        let crossfoots = [];
        if (sum < 10) {
            return '';
        } else {
            let i = 0;
            while (sum >= 10) {
                i++;
                let digits = sum.toString().split('').map(Number);
                sum = _.sum(digits);
                let crossfoot = _.join(digits, ' + ') + ` = ${sum}`;
                crossfoots.push(crossfoot);                
            }
            return i === 1 ? ` (QS: ${crossfoots})` : ` (Iter. QS: ${_.join(crossfoots, '; ')})`; 
        }
    }

    calcNumber(char, mode) {
        if (Number.isSafeInteger(parseInt(char))) {
            return parseInt(char);
        }
        let num;
        let min;
        let max;
        if (['A0', 'A1'].includes(mode)) {
            num = char.charCodeAt(0) - modes[mode];
        } else {
            num = modes[mode] - char.charCodeAt(0);
        }
        if (['A0', 'A25'].includes(mode)) {
            min = 0; max = 26;
        } else {
            min = 1; max = 27;
        }
        return _.inRange(num, min, max) ? num : 0;
    }

}

