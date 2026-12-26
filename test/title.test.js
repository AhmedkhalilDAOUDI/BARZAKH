import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
test('the game is called BARZAKH and still opens saves made before the rename', () => {
  const page = read('index.html');
  assert.match(page, /<title>BARZAKH<\/title>/); assert.match(page, /<h1><img src="assets\/sigil.png"[^>]*><img src="assets\/title-name.png"[^>]*alt="BARZAKH"><\/h1>/); assert.doesNotMatch(page, /unseen/i);
  assert.match(read('src/main.js'), /KEY = 'casa-unseen-v1'/);
});
