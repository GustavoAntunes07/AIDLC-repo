import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addItem, toggleItem, filterItems } from './shopping-list.js';

test('adds trimmed items and toggles the selected item', () => {
  const items = addItem(addItem([], ' rice '), 'beans');
  assert.deepEqual(items, [
    { id: 1, name: 'rice', purchased: false },
    { id: 2, name: 'beans', purchased: false }
  ]);
  assert.deepEqual(toggleItem(items, 2), [
    items[0],
    { ...items[1], purchased: true }
  ]);
  assert.equal(addItem(items, ' '), items);
});

test('filters pending items without changing the complete list', () => {
  const items = [
    { id: 1, name: 'rice', purchased: false },
    { id: 2, name: 'beans', purchased: true },
    { id: 3, name: 'tea', purchased: false }
  ];

  assert.deepEqual(filterItems(items, 'pending'), [items[0], items[2]]);
  assert.equal(filterItems(items, 'all'), items);
  assert.equal(filterItems(items, 'unknown'), items);
  assert.deepEqual(filterItems([], 'pending'), []);
  assert.deepEqual(filterItems(items.map(item => ({ ...item, purchased: true })), 'pending'), []);
  assert.deepEqual(items.map(item => item.id), [1, 2, 3]);
});

test('a purchased item disappears from pending and returns when toggled back', () => {
  const original = [
    { id: 1, name: 'rice', purchased: false },
    { id: 2, name: 'beans', purchased: false }
  ];
  const purchased = toggleItem(original, 1);

  assert.deepEqual(filterItems(purchased, 'pending'), [purchased[1]]);
  const restored = toggleItem(purchased, 1);
  assert.deepEqual(filterItems(restored, 'pending'), [restored[0], restored[1]]);
  assert.deepEqual(original.map(item => item.purchased), [false, false]);
});

test('adding an item keeps the complete list available to the pending filter', () => {
  const purchased = [{ id: 1, name: 'rice', purchased: true }];
  const updated = addItem(purchased, ' beans ');

  assert.deepEqual(filterItems(updated, 'pending'), [
    { id: 2, name: 'beans', purchased: false }
  ]);
  assert.deepEqual(filterItems(updated, 'all'), [
    purchased[0],
    { id: 2, name: 'beans', purchased: false }
  ]);
  assert.deepEqual(filterItems(purchased, 'all'), purchased);
});
