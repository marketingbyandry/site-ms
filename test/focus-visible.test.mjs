import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('index.html affiche un focus clavier visible (WCAG 2.4.7)', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /a:focus-visible[^{]*button:focus-visible[^{]*\{[^}]*outline:\s*3px solid/);
  assert.doesNotMatch(html, /:focus\s*\{[^}]*outline:\s*(none|0)/);
});
