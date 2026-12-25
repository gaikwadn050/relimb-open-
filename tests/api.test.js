import { test } from 'node:test';
import assert from 'node:assert/strict';
import { researchResponse } from '../server/research.js';

const get = suffix => researchResponse('GET', '/api/research' + suffix);
test('combined response serves real dataset and evidence metadata', () => {
  const res = get('');
  assert.equal(res.status, 200);
  assert.equal(res.body.project.version, '0.2.0');
  assert.equal(res.body.datasets.length, 4);
  assert.equal(res.body.evidence.length, 7);
  for (const entry of res.body.evidence) {
    assert.ok(entry.url.startsWith('https://'));
    assert.ok(entry.limitation);
  }
});
test('individual resources are available', () => {
  assert.equal(get('?resource=datasets').body.datasets.length, 4);
  assert.equal(get('?resource=evidence').body.evidence.length, 7);
  assert.equal(get('?resource=project').body.project.researchStatus, 'Proposed');
  assert.equal(get('?resource=health').body.status, 'ok');
});
test('search is case-insensitive and supports empty results', () => {
  assert.equal(get('?resource=datasets&q=gse106269').body.datasets.length, 1);
  assert.equal(get('?resource=evidence&q=HAND2').body.evidence.length, 1);
  assert.equal(get('?resource=datasets&q=nonexistent').body.datasets.length, 0);
});
test('unexpected resources and write requests are rejected', () => {
  assert.equal(get('?resource=unknown').status, 404);
  assert.equal(get('?resource=__proto__').status, 404);
  assert.equal(researchResponse('POST', '/api/research').status, 405);
});
test('response has read-only JSON security headers', () => {
  const res = get('');
  assert.equal(res.headers['X-Content-Type-Options'], 'nosniff');
  assert.equal(res.headers['Content-Type'], 'application/json; charset=utf-8');
  assert.equal(researchResponse('HEAD', '/api/research').status, 200);
});
