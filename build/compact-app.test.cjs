'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { compactClassic, compactCss, compactHtml } = require('./compact-app.cjs');

const fixtures = [
  // Gujarati identifiers, literal values, regular expressions and template raw
  // whitespace that looks like a developer comment must remain exactly intact.
  [
    '/* ordinary source comment */',
    'const ગુજરાતી = "શાળા"; const template = `પ્રથમ ${ ગુજરાતી }',
    '  /* not a comment */',
    '  // not a comment either`;',
    'const re = /ગુજરાતી\\/શાળા/; const q = 8 / 2;',
    'JSON.stringify([ગુજરાતી, template, re.source, q]);',
  ].join('\n'),
  // Restricted productions/ASI, adjacent operators and numeric literals.
  [
    'let n = 2;',
    'function f() { return /* intentionally separated */',
    '  n; }',
    'let x = n + +n; let y = n - -n; let z = 1 .toString();',
    'n',
    '++x;',
    'JSON.stringify([f(), n, x, y, z, 12 / /x/.source.length]);',
  ].join('\n'),
  '/* @license keep this */\n// document localStorage\nconst result = "demo"; result;',
  'let e = 0; function f() { if (e) ; else e++; for (; e < 3; e++) ; } const g = () => { do { e++; } while (e < 9); }; f(); g(); while (e < 12 && e++) ; { ; } e;',
  'const astral = 𐐀 => 𐐀; astral(42);',
];
for (const source of fixtures) {
  const compacted = compactClassic(source);
  assert.equal(new vm.Script(compacted).runInNewContext(), new vm.Script(source).runInNewContext());
  assert.equal(compactClassic(compacted), compacted, 'compaction must be idempotent');
}
const compacted = compactClassic(fixtures[0]);
assert.ok(!compacted.includes('ordinary source comment'));
assert.ok(compacted.includes('  /* not a comment */\n  // not a comment either'));
assert.ok(compactClassic(fixtures[2]).includes('/* @license keep this */'));
assert.ok(compactClassic(fixtures[2]).includes('// document localStorage'));
assert.equal(compactClassic('function a() { if (b) ; }'), 'function a(){if(b);}', 'an empty statement keeps its semicolon');
assert.equal(compactClassic('function a() { return 1; }'), 'function a(){return 1}');
assert.equal(compactClassic('f(`<div>\n  <p>a</p>\n  <b>x</b>\n  <i>y</i> </div>`)'), 'f(`<div><p>a</p><b>x</b>\n  <i>y</i> </div>`)', 'only breaks next to block elements go');
const marker = '  /* required build anchor */';
const anchored = 'const x = 1;\n' + marker + '\nconst y = 2;';
assert.ok(compactClassic(anchored, [marker]).includes(marker));
assert.throws(() => compactClassic(anchored, ['missing']), /exactly one app build marker/);
assert.throws(() => compactClassic(anchored + '\n' + marker, [marker]), /exactly one app build marker/);
assert.throws(() => compactClassic('const x ='), SyntaxError);
// Syntax newer than WebView 80 must fail the build, not the phone.
for (const newer of ['a ||= {};', 'a ??= 1;', 'class A { x = 1 }', 'class A { static {} }', 'x = 1_000;']) {
  assert.throws(() => compactClassic(newer), SyntaxError, newer);
}
// Styles lose comments and line breaks only; words, strings and url() survive.
assert.equal(compactCss('/* a "b */\n.a\n.b,\n.c{\n  color:red; /* x */\n  margin:0 1px\n  2px\n}\n'), '.a .b,.c{color:red;margin:0 1px 2px}');
assert.equal(compactCss('.a::before{content:"/* no */  x"}\n.b{background:url("data:image/svg+xml,%3Cg fill=\'(x)\'/%3E") 0 0}'), '.a::before{content:"/* no */  x"}.b{background:url("data:image/svg+xml,%3Cg fill=\'(x)\'/%3E") 0 0}');
assert.throws(() => compactHtml('<script>1</script>'), /four inline classic scripts/);

// Exercise the actual checked-in artifact. Compaction is deterministic and
// must leave the complete dictionary, head/style and body shell byte-identical.
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n?/g, '\n');
const output = compactHtml(html);
assert.equal(output, html, 'generated HTML must already be compacted');
const open = html.lastIndexOf('<script>') + '<script>'.length;
const close = html.lastIndexOf('</script>');
assert.equal(output.slice(0, open), html.slice(0, open));
assert.equal(output.slice(output.lastIndexOf('</script>')), html.slice(close));
console.log('Parser compaction regressions PASS');
