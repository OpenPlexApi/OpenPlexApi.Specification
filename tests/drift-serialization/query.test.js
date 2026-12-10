import { test, expect } from 'bun:test';
import { readQuery, acceptsKey } from '../../node_modules/@redocly/cli/lib/chunks/openplex-query-serialization.js';

const request = query => ({ query: new URLSearchParams(query) });

test('comma arrays split while invalid members remain available for validation', () => {
  const parameter = { in: 'query', name: 'ids', style: 'form', explode: false, schema: { type: 'array', items: { type: 'integer' } } };
  expect(readQuery(parameter, request('ids=1,2'), [parameter])).toEqual(['1', '2']);
  expect(readQuery(parameter, request('ids=1,bad'), [parameter])).toEqual(['1', 'bad']);
  expect(readQuery(parameter, request(''), [parameter])).toBeUndefined();
});

test('exploded object owns dynamic keys without stealing explicit parameters', () => {
  const parameter = { in: 'query', name: 'filters', schema: { type: 'object', additionalProperties: true } };
  const parameters = [parameter, { in: 'query', name: 'limit', schema: { type: 'integer' } }];
  expect(readQuery(parameter, request('title%3D=Example&limit=1'), parameters)).toEqual({ 'title=': 'Example' });
  expect(readQuery(parameter, request('limit=1'), parameters)).toBeUndefined();
  expect(acceptsKey(parameter, 'title=')).toBe(true);
});

test('closed object retains only declared keys and preserves repeated array values', () => {
  const parameter = { in: 'query', name: 'filters', schema: { type: 'object', additionalProperties: false, properties: { ids: { type: 'array' }, title: { type: 'string' } } } };
  expect(readQuery(parameter, request('ids=1&ids=2&title=&unknown=bad'), [parameter])).toEqual({ ids: ['1', '2'], title: '' });
  expect(acceptsKey(parameter, 'unknown')).toBe(false);
});

test('explicit object properties take precedence over a free-form object', () => {
  const free = { in: 'query', name: 'free', schema: { type: 'object' } };
  const typed = { in: 'query', name: 'typed', schema: { type: 'object', properties: { count: { type: 'integer' } } } };
  expect(readQuery(free, request('count=bad&other=x'), [free, typed])).toEqual({ other: 'x' });
  expect(readQuery(typed, request('count=bad'), [free, typed])).toEqual({ count: 'bad' });
});
