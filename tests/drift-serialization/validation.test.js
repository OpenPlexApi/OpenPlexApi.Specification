import { test, expect } from 'bun:test';
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

test('real drift accepts wire serialization but rejects bad values and missing objects', () => {
  const directory = mkdtempSync(join(tmpdir(), 'openplex-drift-'));
  try {
    const spec = {
      openapi: '3.1.2', info: { title: 'Query regression', version: '1' }, servers: [{ url: 'https://fixture.example.test' }],
      paths: {
        '/array': { get: { operationId: 'arrayCase', parameters: [{ name: 'ids', in: 'query', required: true, style: 'form', explode: false, schema: { type: 'array', items: { type: 'integer' } } }], responses: { '200': { description: 'OK' } } } },
        '/object': { get: { operationId: 'objectCase', parameters: [{ name: 'filter', in: 'query', required: true, style: 'form', explode: true, schema: { type: 'object', required: ['count'], properties: { count: { type: 'integer' } }, additionalProperties: { type: 'integer' } } }], responses: { '200': { description: 'OK' } } } },
      },
    };
    writeFileSync(join(directory, 'spec.json'), JSON.stringify(spec));
    const queries = ['/array?ids=1,2', '/object?count=1&dynamic=2', '/array?ids=1,bad', '/object?count=bad', '/object?dynamic=2', '/object'];
    writeFileSync(join(directory, 'traffic.har'), JSON.stringify({ log: { version: '1.2', entries: queries.map(path => ({ request: { method: 'GET', url: 'https://fixture.example.test' + path }, response: { status: 200, content: { mimeType: 'text/html', text: '' } } })) } }));
    const result = spawnSync(process.execPath, [resolve('node_modules/@redocly/cli/bin/cli.js'), 'drift', join(directory, 'traffic.har'), '--api', join(directory, 'spec.json'), '--rules', 'undocumented-endpoint,schema-consistency', '--format', 'json', '--output', join(directory, 'report.json')], { cwd: directory, timeout: 10000, encoding: 'utf8' });
    expect(result.error).toBeUndefined();
    expect(result.status).toBe(1);
    const report = JSON.parse(readFileSync(join(directory, 'report.json'), 'utf8'));
    expect(report.run.totalExchanges).toBe(6);
    expect(report.run.documentedExchanges).toBe(6);
    expect(report.run.skippedExchanges).toBe(0);
    expect(report.problems.filter(problem => problem.exchangeIndex < 2)).toEqual([]);
    expect(new Set(report.problems.map(problem => problem.exchangeIndex))).toEqual(new Set([2, 3, 4, 5]));
    expect(report.problems.every(problem => problem.severity === 'error')).toBe(true);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}, 15000);
