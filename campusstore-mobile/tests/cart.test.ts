import assert from 'node:assert/strict';
import { test } from 'node:test';

import { addItem, countOf } from '../src/utils/cart.ts';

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
