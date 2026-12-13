import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const bundle = readFileSync(new URL('../public/curve-lab.js', import.meta.url), 'utf8');

function loadLab() {
  const elements = new Map();
  function element(name) {
    if (!elements.has(name)) {
      elements.set(name, {
        value: '', textContent: '', innerHTML: '', style: {},
        replaceChildren() {}, append() {}, classList: { toggle() {} },
      });
    }
    return elements.get(name);
  }
  const document = { getElementById: element, querySelector: element, createElement: () => ({}) };
  runInNewContext(bundle, {
    document, crypto: webcrypto, atob, btoa, TextEncoder, Uint8Array, Uint32Array,
    ArrayBuffer, DataView, BigInt64Array, BigUint64Array, Uint16Array, Int32Array,
  });
  return element;
}

test('both signatures verify and both reject an edited message', async () => {
  const element = loadLab();
  element('message').value = 'review fixture';
  await element('sign').onclick();
  assert.match(element('pairs').innerHTML, /Both verified/);
  assert.equal(element('pairs').innerHTML.match(/>VALID</g)?.length, 2);

  element('message').value += '!';
  await element('recheck').onclick();
  assert.match(element('pairs').innerHTML, /Verification failed/);
  assert.equal(element('pairs').innerHTML.match(/>INVALID</g)?.length, 2);
});

test('malformed transaction bytes disable mutation and report failure', () => {
  const element = loadLab();
  element('raw').value = 'AQ==';
  element('verify').onclick();
  assert.equal(element('statusText').textContent, 'Unable to verify');
  assert.equal(element('flip').disabled, true);
});
