/* The app must open on Android System WebView 80 and newer. The compactor
   rejects newer syntax in the website bundle; this also covers the Android-only
   scripts, and built-in functions that parse fine but are missing at run time. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const acorn = require('acorn');

// Name -> first WebView version that has it. Matched as a property or global.
const NEWER = {
  replaceAll: 85, replaceChildren: 86, at: 92, randomUUID: 92, hasOwn: 93, structuredClone: 98,
  findLast: 97, findLastIndex: 97, toSorted: 110, toReversed: 110, toSpliced: 110, groupBy: 117,
  any: 85, WeakRef: 84, checkVisibility: 105, showPopover: 114, setHTMLUnsafe: 124,
};
// The app's own helper replaces Object.hasOwn and shares its name.
const isNewer = node => {
  if (!['CallExpression', 'NewExpression'].includes(node.type)) return '';
  const { callee } = node; // only calls: data fields such as record.at are fine
  if (callee.type === 'MemberExpression') return !callee.computed && Object.hasOwn(NEWER, callee.property.name) ? callee.property.name : '';
  return ['structuredClone', 'WeakRef'].includes(callee.name) ? callee.name : '';
};

function findNewer(source) {
  const found = [];
  (function walk(node) {
    if (Array.isArray(node)) return node.forEach(walk);
    if (!node || typeof node.type !== 'string') return;
    const name = isNewer(node);
    if (name) found.push(`${name} (WebView ${NEWER[name]})`);
    Object.values(node).forEach(value => { if (value && typeof value === 'object') walk(value); });
  })(acorn.parse(source, { ecmaVersion: 2020, sourceType: 'script' }));
  return found;
}

assert.equal(findNewer("Object.hasOwn(a, 'b'); x.replaceChildren(); structuredClone(y); z?.at(-1);").length, 4);
assert.deepEqual(findNewer('hasOwn(a, b); y?.z ?? 1; row.at < 5;'), []);

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const sources = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m, i) => ['index.html script ' + (i + 1), m[1]]);
assert.equal(sources.length, 4);
for (const file of ['enterprise.js', 'profile.js', 'picker.js']) sources.push([file, fs.readFileSync(path.join(root, 'android/web', file), 'utf8')]);
for (const [name, source] of sources) assert.deepEqual(findNewer(source), [], name + ' uses functions missing from WebView 80');
console.log('WebView 80 support PASS');
