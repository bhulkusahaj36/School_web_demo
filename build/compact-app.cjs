/* Build-only lexical compaction. Never rename identifiers, rewrite expressions,
   alter literal/template tokens, change CSS rules or decode code in the browser. */
'use strict';
const fs = require('node:fs');
const acorn = require('acorn');

// The Android generator intentionally fails closed on exact insertion points.
// Both builders preserve these whole source lines, including comments/spacing.
const ANDROID_ANCHORS = [
  "KEY = 'anandvan.v1'",
  "SKEY = 'anandvan.session'",
  "BRAND_KEY = 'anandvan.brand'",
  "TOUR_SNAP = 'anandvan.tourSnap'",
  "const BRAND_DEFAULT = { name: 'આનંદવન પ્રાથમિક શાળા', nameEn: 'Anandvan Primary School', place: 'વિસનગર', accent: '#2D3B7A' };",
  "const SCHOOL_SALT = 'anandvan-demo-1978';",
  '  /* sections: Std 1–8 only (no Balvatika), two divisions each. Total 412 */',
  '(function boot() {',
];

// Newest syntax the app may use. 2020 runs on Android System WebView 80 and
// newer; later syntax stops the whole app from opening on older phones.
const ECMA_VERSION = 2020;

function parse(source, ecmaVersion = ECMA_VERSION) {
  const tokens = [], comments = [];
  const tree = acorn.parse(source, { ecmaVersion, sourceType: 'script', onToken: tokens, onComment: comments });
  return { tree, tokens, comments };
}
function syntaxTree(tree, markup = text => text) {
  // Positions necessarily change, but every other AST field must match.
  return JSON.stringify(tree, (key, value) =>
    ['start', 'end', 'loc', 'range'].includes(key) ? undefined :
      value && value.type === 'TemplateElement' ? { type: value.type, tail: value.tail, raw: markup(value.value.raw), cooked: markup(value.value.cooked) } :
      typeof value === 'bigint' ? String(value) : value);
}
function lineRange(source, start, end) {
  const before = start === 0 ? -1 : source.lastIndexOf('\n', start - 1);
  const after = source.indexOf('\n', end);
  return [before + 1, after < 0 ? source.length : after + 1];
}
function protectedRanges(source, comments, anchors) {
  const spans = [];
  for (const marker of anchors) {
    const start = source.indexOf(marker);
    if (start < 0 || source.indexOf(marker, start + marker.length) !== -1) {
      throw new Error('Expected exactly one app build marker: ' + marker);
    }
    spans.push(lineRange(source, start, start + marker.length));
  }
  // Also retain storage-call inventory and documented storage mentions exactly,
  // plus license notices and any source directives. No changes to scope_storage().
  for (const match of source.matchAll(/\b(?:localStorage|sessionStorage)\b/g)) {
    spans.push(lineRange(source, match.index, match.index + match[0].length));
  }
  for (const comment of comments) {
    if (/@license|@preserve|copyright|^!|sourceMappingURL|sourceURL/i.test(comment.value)) {
      spans.push([comment.start, comment.end]);
    }
  }
  return spans;
}

const wordChar = /[\p{ID_Continue}$\\]/u;
const tokenText = (source, token) => {
  const raw = source.slice(token.start, token.end);
  return token.type.label === 'template' ? compactMarkup(raw) : raw;
};
function gapText(gap, left, right) {
  // Keep line-termination semantics (ASI/restricted productions). All token
  // bytes, including newlines inside strings and templates, remain untouched.
  // No statement can end right after these, or right before a closing bracket,
  // so the break is dropped there. verifyEquivalent() still checks the result.
  if (/[\r\n\u2028\u2029]/u.test(gap)) return left && /[;,{([]$/.test(left) || /^[)\]}]/.test(right) ? '' : '\n';
  if (!gap || !left || !right) return '';
  const a = left.at(-1), b = right[0];
  // Conservatively retain separators adjacent to astral Unicode characters.
  if (/[\uD800-\uDFFF]/u.test(a) || /[\uD800-\uDFFF]/u.test(b)) return ' ';
  // Preserve a separator for word/numeric adjacency, increment/decrement,
  // comments/regex delimiters and HTML-comment starts.
  if ((wordChar.test(a) && wordChar.test(b)) ||
      ((a === '+' || a === '-') && a === b) ||
      (a === '/' && (b === '/' || b === '*')) ||
      (a === '.' && /[0-9]/.test(b)) || (/[0-9]/.test(a) && b === '.') ||
      (a === '<' && b === '!')) return ' ';
  return '';
}
// A semicolon right before a closing brace is optional, except where it is an
// empty statement of its own. The syntax tree must still be identical.
function optionalSemicolons(source, parsed, spans) {
  const empty = new Set();
  (function walk(node) {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) return node.forEach(walk);
    if (node.type === 'EmptyStatement') empty.add(node.start);
    for (const key of Object.keys(node)) if (key !== 'type') walk(node[key]);
  })(parsed.tree);
  return new Set(parsed.tokens.filter((token, i, all) => source.slice(token.start, token.end) === ';' && all[i + 1] &&
    source.slice(all[i + 1].start, all[i + 1].end) === '}' && !empty.has(token.start) &&
    !spans.some(([a, b]) => all[i - 1].end < b && all[i + 1].start > a)));
}
// Page markup inside templates: a line break with its indentation next to a
// block element is never shown, so it is dropped. Text and inline spacing stay.
const BLOCK = '(?:div|section|ul|ol|li|p|h[1-6]|table|thead|tbody|tr|td|th|form)';
const markupBreak = new RegExp('(<\\/?' + BLOCK + '\\b[^<>]*>)\\n\\s*(?=<)|>\\n\\s*(?=<\\/?' + BLOCK + '\\b)', 'g');
const compactMarkup = text => text.replace(markupBreak, (m, tag) => tag || '>');
function verifyEquivalent(before, original, after, compacted, dropped) {
  before = { tree: before.tree, tokens: before.tokens.filter(token => !dropped.has(token)) };
  if (before.tokens.length !== after.tokens.length) throw new Error('Compaction changed token count');
  for (let i = 0; i < before.tokens.length; i++) {
    const a = before.tokens[i], b = after.tokens[i];
    if (a.type.label !== b.type.label || tokenText(original, a) !== compacted.slice(b.start, b.end)) {
      throw new Error('Compaction changed JavaScript token at offset ' + a.start);
    }
  }
  if (syntaxTree(before.tree, compactMarkup) !== syntaxTree(after.tree)) {
    throw new Error('Compaction changed JavaScript syntax tree');
  }
}
function compactClassic(source, anchors = []) {
  const parsed = parse(source);
  const spans = protectedRanges(source, parsed.comments, anchors);
  const dropped = optionalSemicolons(source, parsed, spans);
  const pieces = [];
  let end = 0, previous = '';
  for (const token of parsed.tokens) {
    if (dropped.has(token)) continue;
    const gap = source.slice(end, token.start);
    const raw = tokenText(source, token);
    // Only gaps between actual parsed tokens can be compacted. Unknown or
    // ambiguous token boundaries fail the independent reparse/equivalence gate.
    if (gap && spans.some(([a, b]) => end < b && token.start > a)) pieces.push(gap);
    else pieces.push(gapText(gap, previous, raw));
    pieces.push(raw);
    end = token.end;
    previous = raw || previous;
  }
  const compacted = pieces.join('');
  verifyEquivalent(parsed, source, parse(compacted), compacted, dropped);
  return compacted;
}

// Page styles: drop comments and line breaks only. Strings and url() stay as
// they are, and a line break that separates two words becomes one space.
function compactCss(css) {
  return css.replace(/"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|url\((?:"[^"]*"|'[^']*'|[^)"']*)\)|\/\*[\s\S]*?\*\//g, m => m.startsWith('/*') ? '\n' : m.replace(/\n/g, '\0'))
    .replace(/[ \t]*\n\s*/g, (m, at, all) => {
      const before = all[at - 1], after = all[at + m.length];
      return !before || !after || '{};,'.includes(before) || '{}'.includes(after) ? '' : ' ';
    }).replace(/\0/g, '\n');
}

function compactHtml(html) {
  // Known classic script layout in the generated one-file page:
  // early data saver, dictionary, old-browser notice, main application. Fail rather than compact
  // a guessed script if the build layout changes.
  const scripts = [...html.matchAll(/<script>/g)];
  const ends = [...html.matchAll(/<\/script>/g)];
  if (scripts.length !== 4 || ends.length !== 4 ||
      scripts.some((open, i) => open.index > ends[i].index ||
        (i > 0 && open.index < ends[i - 1].index)) ||
      !html.endsWith('</script>\n</body>\n</html>\n')) {
    throw new Error('Expected four inline classic scripts and the generated app footer');
  }
  const css = html.indexOf('<style>') + '<style>'.length, cssEnd = html.indexOf('</style>');
  if (css < '<style>'.length || cssEnd < css || cssEnd > scripts[1].index) throw new Error('Expected the page styles in the head');
  const start = scripts[3].index + '<script>'.length, end = ends[3].index;
  const body = html.indexOf('<body ');
  if (body < 0 || body < ends[1].index || scripts[2].index < body || end !== html.lastIndexOf('</script>')) {
    throw new Error('Expected the application script in the generated body');
  }
  // Validate, but never modify the early boot script or Gujarati dictionary.
  for (let i = 0; i < 2; i++) parse(html.slice(scripts[i].index + '<script>'.length, ends[i].index));
  // The notice must run on browsers that cannot run the app itself.
  parse(html.slice(scripts[2].index + '<script>'.length, ends[2].index), 5);
  return html.slice(0, css) + compactCss(html.slice(css, cssEnd)) + html.slice(cssEnd, start) + compactClassic(html.slice(start, end), ANDROID_ANCHORS) + html.slice(end);
}

if (require.main === module) {
  const [file, ...extra] = process.argv.slice(2);
  if (!file || extra.length) throw new Error('Usage: node build/compact-app.cjs <temporary-generated-html>');
  // Normalize transport line endings as the existing POSIX Python builder does.
  // The two builders only hand us a temporary artifact, never the live OUT.
  const html = fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
  const compacted = compactHtml(html);
  fs.writeFileSync(file, compacted, 'utf8');
  console.log('App compaction:', Buffer.byteLength(html), '→', Buffer.byteLength(compacted), 'bytes');
}

module.exports = { compactClassic, compactCss, compactHtml };
