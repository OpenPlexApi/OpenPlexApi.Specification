import { test, expect } from 'bun:test';
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { spec } from './bundle.js';
import { readQuery } from '../../node_modules/@redocly/cli/lib/chunks/openplex-query-serialization.js';

const metadata = spec.paths['/library/metadata/{ids}'];

test('metadata edits expand encoded bracket keys at the top level, preserving empty values and delimiters', () => {
  const parameters = metadata.put.parameters;
  const args = parameters.find(p => p.in === 'query' && p.name === 'args');
  const query = new URLSearchParams('title=A%20%26%20B%3DC&genre%5B0%5D.tag.thumb=');
  expect(readQuery(args, { query }, parameters)).toEqual({ title: 'A & B=C', 'genre[0].tag.thumb': '' });
});

test('metadata requests require the client identifier header and one comma-separated path value', () => {
  const parameters = metadata.get.parameters.map(p => p.$ref ? spec.components.parameters[p.$ref.split('/').at(-1)] : p);
  expect(parameters).toContainEqual(expect.objectContaining({ name: 'X-Plex-Client-Identifier', in: 'header', required: true }));
  expect(parameters.find(p => p.name === 'ids')).toMatchObject({ in: 'path', required: true, schema: { type: 'string' } });
});

for (const path of ['/library/sections/{sectionId}/all', '/library/metadata/{ids}']) {
  test(`${path} distinguishes attribute selection, additional attributes and child elements`, () => {
    const parameters = spec.paths[path].get.parameters.map(p => p.$ref ? spec.components.parameters[p.$ref.split('/').at(-1)] : p);
    const query = new URLSearchParams('includeFields=ratingKey,title&includeOptionalFields=thumbBlurHash,artBlurHash&includeElements=Metadata,Genre');
    for (const [name, value] of query) {
      const parameter = parameters.find(p => p.in === 'query' && p.name === name);
      expect(parameter.schema.type).toBe('string');
      expect(parameter.required).not.toBe(true);
      expect(readQuery(parameter, { query }, parameters)).toBe(value);
    }
  });
}

test('drift distinguishes comma lists, repeated keys, numeric flags, casing and missing headers', () => {
  const directory = mkdtempSync(join(tmpdir(), 'openplex-requests-'));
  try {
    const cases = [
      { path: '/media/providers/metadata?metadataTypes=1,2' },
      { path: '/media/providers/metadata?metadataTypes=1,bad', invalid: true },
      { path: '/hubs/popularInLibraries?contentDirectoryID=1&contentDirectoryID=2' },
      { path: '/hubs/popularInLibraries?contentDirectoryID=1&contentDirectoryID=bad', invalid: true },
      { path: '/hubs/popularInLibraries?contentDirectoryID=1,2', invalid: true },
      { path: '/library/metadata/21/children?includeFields=ratingKey,title&includeOptionalElements=Stream', client: true },
      { path: '/library/metadata/21/grandchildren?includeGuids=1&includeBandwidths=1', client: true },
      { path: '/library/metadata/21/grandchildren?includeGuids=2', client: true, invalid: true },
      { path: '/library/metadata/21/allLeaves?includeBandwidths=2', client: true, invalid: true },
      { path: '/library/sections/1/allLeaves?includeBandwidths=1&excludeFields=id,key', client: true },
      { path: '/library/collections/14/items?includeGuids=2', client: true, invalid: true },
      { path: '/hubs/sections/1?count=1&includeBandwidths=2', client: true, invalid: true },
      { path: '/library/sections/1/genre?type=9', client: true },
      { path: '/library/sections/1/genre?type=album', client: true, invalid: true },
      { path: '/library/sections/1/all?type=1&studio=Example%20Studio&decade=1990', client: true },
      { path: '/library/sections/1/all?type=1&decade=nineties', client: true, invalid: true },
      { path: '/library/sections/1/all?type=4&hdr10plus=0&dovi=1&inProgress=0', client: true },
      { path: '/library/sections/1/all?type=4&hdr10plus=2', client: true, invalid: true },
      { path: '/library/sections/1/all?type=2&unwatchedLeaves=true', client: true, invalid: true },
      { path: '/library/sections/1/search?type=1', client: true },
      { path: '/library/sections/1/search?type=1&query=the&includeGuids=1', client: true },
      { path: '/library/sections/1/search?query=the', client: true, invalid: true },
      { path: '/library/sections/1/search?type=movie', client: true, invalid: true },
      { path: '/library/all?type=4&limit=1&includeFields=ratingKey,title', client: true },
      { path: '/library/all?type=4&limit=1&includeBandwidths=2', client: true, invalid: true },
      { path: '/library/metadata/42%2C43?includeAllConcerts=1', client: true },
      { path: '/library/metadata/42%2C43?includeAllConcerts=2', client: true, invalid: true },
      { path: '/library/metadata/42%2C43?includeallconcerts=1', client: true, invalid: true },
      { path: '/library/metadata/42%2C43?includeAllConcerts=1', invalid: true },
    ];
    writeFileSync(join(directory, 'traffic.har'), JSON.stringify({
      log: {
        version: '1.2',
        entries: cases.map(({ path, client }) => ({
          request: {
            method: 'GET',
            url: `https://pms.example.test${path}`,
            headers: client ? [{ name: 'X-Plex-Client-Identifier', value: 'offline-example' }] : [],
          },
          response: { status: 200, content: { mimeType: 'application/json', text: '{"MediaContainer":{"size":0}}' } },
        })),
      },
    }));

    const api = join(directory, 'plex.json');
    writeFileSync(api, JSON.stringify(spec));
    const result = spawnSync(process.execPath, [
      resolve('node_modules/@redocly/cli/bin/cli.js'), 'drift',
      join(directory, 'traffic.har'), '--api', api, '--server', 'https://pms.example.test',
      '--rules', 'undocumented-endpoint,schema-consistency', '--format', 'json',
      '--output', join(directory, 'report.json'),
    ], { cwd: directory, timeout: 10000, encoding: 'utf8' });

    expect(result.error).toBeUndefined();
    expect(result.status, result.stderr).toBe(1);
    const report = JSON.parse(readFileSync(join(directory, 'report.json'), 'utf8'));
    expect(report.run.totalExchanges).toBe(cases.length);
    expect(report.run.documentedExchanges).toBe(cases.length);
    expect(report.run.skippedExchanges).toBe(0);
    for (const [index, { path, invalid }] of cases.entries()) {
      const findings = report.problems.filter(problem => problem.exchangeIndex === index);
      if (invalid) expect(findings.length, path).toBeGreaterThan(0);
      else expect(findings, path).toEqual([]);
    }
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}, 15000);
