import assert from 'node:assert/strict';
import { test } from 'node:test';

import { displayName, initialsOf, memberSince } from '../src/utils/profile.ts';

test('a missing or unusable name falls back safely', () => {
  for (const value of [undefined, null, '', '   ', 42, {}]) {
    assert.equal(displayName(value), 'CampusStore student');
  }
  assert.equal(displayName('  Test Student '), 'Test Student');
});

test('initials use the first and last word', () => {
  assert.equal(initialsOf('Test Student'), 'TS');
  assert.equal(initialsOf('asha'), 'A');
  assert.equal(initialsOf('One Two  Three'), 'OT');
});

test('a missing or broken date is handled', () => {
  assert.equal(memberSince(undefined), 'Not available');
  assert.equal(memberSince('nonsense'), 'Not available');
  assert.match(memberSince('2026-12-29T10:00:00Z'), /2026/);
});
