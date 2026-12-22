import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeTemplateLineBreaks } from '../src/lib/template-text.js';

test('keeps real newline characters unchanged', () => {
  assert.equal(normalizeTemplateLineBreaks('Designing\nwhat comes next.'), 'Designing\nwhat comes next.');
});

test('converts literal escaped newline sequences', () => {
  assert.equal(normalizeTemplateLineBreaks('Designing\\nwhat comes next.'), 'Designing\nwhat comes next.');
});

test('converts escaped Windows newline sequences', () => {
  assert.equal(normalizeTemplateLineBreaks('Line one\\r\\nLine two'), 'Line one\nLine two');
});

test('handles nullish and non-string input safely', () => {
  assert.equal(normalizeTemplateLineBreaks(null), '');
  assert.equal(normalizeTemplateLineBreaks(42), '42');
});

test('does not alter ordinary backslashes', () => {
  assert.equal(normalizeTemplateLineBreaks('C:\\design\\assets'), 'C:\\design\\assets');
});
