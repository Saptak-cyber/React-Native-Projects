import assert from 'node:assert/strict';
import { test } from 'node:test';

import { validateAuthForm } from '../src/utils/validation.ts';

const valid = {
  fullName: 'Test Student',
  email: 'student@example.com',
  password: 'notebook1',
  confirmPassword: 'notebook1',
};

test('a complete form passes in both modes', () => {
  assert.equal(validateAuthForm('sign-up', valid), null);
  assert.equal(validateAuthForm('sign-in', valid), null);
});

test('blank and malformed emails are blocked', () => {
  for (const email of ['', '   ', 'student', 'student@', '@example.com', 'a b@example.com', 'a@b']) {
    assert.match(validateAuthForm('sign-in', { ...valid, email }) ?? '', /email/, `"${email}"`);
  }
});

test('spaces around an email are allowed because they are trimmed', () => {
  assert.equal(validateAuthForm('sign-in', { ...valid, email: ' student@example.com ' }), null);
});

test('sign-up needs a name, 8 characters and a matching confirmation', () => {
  const problem = (change: Partial<typeof valid>) =>
    validateAuthForm('sign-up', { ...valid, ...change }) ?? '';
  assert.match(problem({ fullName: '  ' }), /name/);
  assert.match(problem({ password: '1234567', confirmPassword: '1234567' }), /8 characters/);
  assert.equal(problem({ password: '12345678', confirmPassword: '12345678' }), '');
  assert.match(problem({ confirmPassword: 'notebook2' }), /match/);
});

test('passwords are never trimmed', () => {
  assert.match(
    validateAuthForm('sign-up', { ...valid, confirmPassword: 'notebook1 ' }) ?? '',
    /match/,
  );
});

test('sign-in ignores name, length and confirmation', () => {
  const form = { ...valid, fullName: '', password: 'short', confirmPassword: '' };
  assert.equal(validateAuthForm('sign-in', form), null);
});
