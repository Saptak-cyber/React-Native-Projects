import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  addItem,
  countOf,
  decrementItem,
  formatRupees,
  totalAmountOf,
  totalItemsOf,
} from '../src/utils/cart.ts';

const product = (id: string, name: string, price: number) => ({
  id,
  name,
  price,
  category_id: '1',
  quantity: '1 piece',
  image: '',
});

const notebook = product('9', 'Ruled Notebook', 50);

test('adding the same product twice gives one row with count 2', () => {
  const items = addItem(addItem([], notebook), notebook);
  assert.equal(items.length, 1);
  assert.equal(countOf(items, '9'), 2);
});

test('same name but different id stays as two rows', () => {
  const items = addItem(addItem([], notebook), product('10', 'Ruled Notebook', 50));
  assert.deepEqual(
    items.map((item) => [item.product.id, item.count]),
    [['9', 1], ['10', 1]],
  );
});

test('adding never edits the previous basket', () => {
  const before = Object.freeze([Object.freeze({ product: notebook, count: 1 })]);
  const after = addItem([...before], notebook);
  assert.equal(before[0].count, 1);
  assert.equal(after[0].count, 2);
});

test('an unknown product has count 0', () => {
  assert.equal(countOf([], '9'), 0);
});

test('decrementing goes 2, 1, then removes the row', () => {
  const two = addItem(addItem([], notebook), notebook);
  const one = decrementItem(two, '9');
  assert.equal(countOf(one, '9'), 1);
  assert.deepEqual(decrementItem(one, '9'), []);
});

test('decrementing an unknown id leaves other rows alone', () => {
  const items = addItem([], notebook);
  assert.deepEqual(decrementItem(items, 'missing'), items);
});

test('two ₹50 notebooks and a ₹30 pen are 3 items and ₹130.00', () => {
  const basket = addItem(addItem(addItem([], notebook), notebook), product('8', 'Gel Pen', 30));
  assert.equal(totalItemsOf(basket), 3);
  assert.equal(formatRupees(totalAmountOf(basket)), '₹130.00');

  const fewer = decrementItem(basket, '9');
  assert.equal(totalItemsOf(fewer), 2);
  assert.equal(formatRupees(totalAmountOf(fewer)), '₹80.00');
});

test('an empty basket totals zero', () => {
  assert.equal(totalItemsOf([]), 0);
  assert.equal(formatRupees(totalAmountOf([])), '₹0.00');
});
