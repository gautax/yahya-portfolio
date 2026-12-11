import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { insertAppHtml } from '../scripts/static-html.mjs';

test('static rendering inserts literal dollar tokens without replacement-string substitution', () => {
  const text = "Budget $$ / match $& / prefix $` / suffix $' / group $1";
  const rendered = renderToString(createElement('p', null, text));
  assert.equal(insertAppHtml('<main><!--app-html--></main>', rendered), `<main>${rendered}</main>`);
});

test('static rendering fails closed when the insertion point is missing', () => {
  assert.throws(() => insertAppHtml('<main></main>', '<p>Profile</p>'), /Missing static HTML insertion point/);
});
