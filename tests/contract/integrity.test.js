import { test, expect } from 'bun:test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { spec } from './bundle.js';

const readYaml = path => Bun.YAML.parse(readFileSync(path, 'utf8'));
const root = readYaml('openapi/openapi.yaml');
const inventory = readYaml('coverage-operations.yaml');
const methods = new Set(['get', 'put', 'post', 'delete', 'options', 'head', 'patch', 'trace']);
const effectiveOperations = document => {
  const operations = new Set();
  for (const [path, item] of Object.entries(document.paths)) {
    const servers = item.servers ?? document.servers;
    for (const [method, operation] of Object.entries(item)) {
      if (!methods.has(method)) continue;
      const urls = (operation.servers ?? servers).map(server => server.url).sort();
      operations.add(`${method.toUpperCase()} ${path} on ${urls.join(', ')}`);
    }
  }
  return operations;
};

test('coverage inventory matches effective server, method, and literal path', () => {
  const expected = new Set();
  for (const service of Object.values(inventory.services)) {
    const urls = [...service.servers].sort().join(', ');
    for (const [path, verbs] of Object.entries(service.paths)) {
      for (const verb of verbs) expected.add(`${verb} ${path} on ${urls}`);
    }
  }
  expect([...effectiveOperations(spec)].sort()).toEqual([...expected].sort());
});

const schemaFiles = [...new Bun.Glob('openapi/components/schemas/**/*.{yaml,yml}').scanSync('.')];

test('named models are registered and field files are reachable from the contract', () => {
  const { fileDependencies } = JSON.parse(readFileSync('dist/bundle-meta.json', 'utf8'));
  const bundled = new Set(fileDependencies.map(file => resolve(file)));
  const registered = new Set();
  for (const [name, schema] of Object.entries(root.components.schemas)) {
    registered.add(resolve('openapi', schema.$ref));
    expect(spec.components.schemas, name).toHaveProperty(name);
  }
  expect(schemaFiles.filter(file => !bundled.has(resolve(file)))).toEqual([]);
  expect(schemaFiles.filter(file => !file.includes('/fields/') && !registered.has(resolve(file)))).toEqual([]);
});

test('schema paths and public model names are each unique on case-insensitive systems', () => {
  for (const names of [schemaFiles, Object.keys(root.components.schemas)]) {
    const seen = new Map();
    for (const name of names) {
      const key = name.toLowerCase();
      expect(seen.get(key), `Case-insensitive collision with ${name}`).toBeUndefined();
      seen.set(key, name);
    }
  }
});

test('enum name lists cover each wire value exactly once, including inline parameters', () => {
  function check(node, path) {
    if (!node || typeof node !== 'object') return;
    for (const key of ['x-enum-varnames', 'x-speakeasy-enums']) {
      if (!Object.hasOwn(node, key)) continue;
      const names = node[key];
      const values = Object.hasOwn(node, 'const') ? [node.const] : node.enum;
      const location = `${path}/${key}`;
      expect(values, location).toBeArray();
      expect(names, location).toBeArray();
      expect(names, location).toHaveLength(values.length);
      expect(new Set(names).size, location).toBe(values.length);
      if (key === 'x-enum-varnames') {
        for (const name of names) expect(name, location).toMatch(/^[A-Z][A-Za-z0-9]*$/);
      }
    }
    for (const [key, child] of Object.entries(node)) {
      if (key !== 'example' && key !== 'examples') check(child, `${path}/${key}`);
    }
  }
  check(spec, '#');
});

test('numeric and text media types map to the same SDK members', () => {
  const { MediaType, MediaTypeString } = spec.components.schemas;
  const media = { movie: 1, show: 2, season: 3, episode: 4, trailer: 5, person: 7, artist: 8, album: 9,
    track: 10, clip: 12, photo: 13, photoalbum: 14, playlist: 15, playlistfolder: 16, collection: 18 };
  for (const key of ['x-enum-varnames', 'x-speakeasy-enums']) {
    for (const [label, code] of Object.entries(media)) {
      const expected = label === 'show' ? 'tvshow' : label;
      for (const [schema, value] of [[MediaType, code], [MediaTypeString, label]]) {
        const name = schema[key][schema.enum.indexOf(value)];
        expect(name.replaceAll('_', '').toLowerCase(), `${key} for ${value}`).toBe(expected);
      }
    }
  }
});
