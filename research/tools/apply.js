// Apply browser-confirmed patches to data/horses.js (or data/locations.js) in place, keeping formatting.
// Usage: node apply.js <data-file> <patches.json> [--dry]
// patches.json: [{ id, set: { 'legs.LH': "'sock'", 'gear.hoodColors': "{ main: '#fff', ... }" },
//                  addSources: ['url', ...], removeUncertain: ['prefix', ...], addUncertain: ['text', ...] }, ...]
// Values in `set` are JS literal source text. Paths are field.sub (two levels) or a top-level field.
const fs = require('fs');
const [file, patchFile, dryFlag] = process.argv.slice(2);
const dry = dryFlag === '--dry';
let src = fs.readFileSync(file, 'utf8');
const patches = JSON.parse(fs.readFileSync(patchFile, 'utf8'));
const log = [];
let errors = 0;

// End index of a JS literal starting at i (string, number, bool, null, object, array).
function literalEnd(s, i) {
  const c = s[i];
  if (c === "'" || c === '"' || c === '`') {
    let j = i + 1;
    while (j < s.length && s[j] !== c) { if (s[j] === '\\') j++; j++; }
    return j + 1;
  }
  if (c === '{' || c === '[') {
    let depth = 0, j = i;
    for (; j < s.length; j++) {
      const d = s[j];
      if (d === "'" || d === '"' || d === '`') { j = literalEnd(s, j) - 1; continue; }
      if (d === '/' && s[j + 1] === '/') { while (j < s.length && s[j] !== '\n') j++; continue; }
      if (d === '/' && s[j + 1] === '*') { j = s.indexOf('*/', j + 2) + 1; continue; }
      if (d === '{' || d === '[') depth++;
      else if (d === '}' || d === ']') { depth--; if (depth === 0) return j + 1; }
    }
    throw new Error('unbalanced literal');
  }
  const m = /^[^,}\]\n]+/.exec(s.slice(i));
  return i + m[0].trimEnd().length;
}

// Find `key:` at top level of the object literal spanning [a, b) (depth 1 relative to the opening brace at a).
function findKey(s, a, b, key) {
  let depth = 0;
  for (let j = a; j < b; j++) {
    const d = s[j];
    if (d === "'" || d === '"') { j = literalEnd(s, j) - 1; continue; }
    if (d === '/' && s[j + 1] === '/') { while (j < b && s[j] !== '\n') j++; continue; }
    if (d === '{' || d === '[') { depth++; continue; }
    if (d === '}' || d === ']') { depth--; continue; }
    if (depth === 1 && s.startsWith(key + ':', j) && /[\s{,]/.test(s[j - 1])) {
      let v = j + key.length + 1;
      while (s[v] === ' ') v++;
      return v;
    }
  }
  return -1;
}

function entryRange(id) {
  const re = new RegExp(`\\n  \\{\\r?\\n    id: '${id.replace(/[-]/g, '\\-')}'`);
  const m = re.exec(src);
  if (!m) throw new Error(`no entry ${id}`);
  const a = m.index + 3; // at '{'
  return [a, literalEnd(src, a)];
}

function setPath(id, path, value) {
  const r = entryRange(id);
  if (!r) throw new Error(`no entry ${id}`);
  const parts = path.split('.');
  let [a, b] = r;
  for (let k = 0; k < parts.length; k++) {
    const v = findKey(src, a, b, parts[k]);
    if (v < 0) {
      // insert a missing key before the closing brace of the current object
      const close = b - 1;
      const before = src.slice(a, close).trimEnd();
      const sep = before.endsWith(',') || before.endsWith('{') ? ' ' : ', ';
      const ins = k === parts.length - 1 ? `${parts[k]}: ${value}` : null;
      if (!ins) throw new Error(`${id}: missing ${parts.slice(0, k + 1).join('.')}`);
      const at = a + before.length;
      const old = src.slice(at, close);
      src = src.slice(0, at) + sep + ins + (old.includes('\n') ? old : ' ') + src.slice(close);
      return `+ ${path} = ${value}`;
    }
    const e = literalEnd(src, v);
    if (k === parts.length - 1) {
      const old = src.slice(v, e);
      if (old === value) return `= ${path} already ${value}`;
      src = src.slice(0, v) + value + src.slice(e);
      return `~ ${path}: ${old} -> ${value}`;
    }
    [a, b] = [v, e];
  }
}

function editArray(id, key, fn) {
  const r = entryRange(id);
  const v = findKey(src, r[0], r[1], key);
  if (v < 0) throw new Error(`${id}: no ${key}`);
  const e = literalEnd(src, v);
  const arr = Function(`return ${src.slice(v, e)}`)();
  const out = fn(arr);
  const lit = '[' + out.map((x) => `'${String(x).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`).join(', ') + ']';
  src = src.slice(0, v) + lit + src.slice(e);
  return { before: arr.length, after: out.length };
}

for (const p of patches) {
  try {
    for (const [path, value] of Object.entries(p.set || {})) log.push(`${p.id}: ${setPath(p.id, path, value)}`);
    if (p.addSources && p.addSources.length) {
      const r = editArray(p.id, 'sources', (a) => a.concat(p.addSources.filter((u) => !a.includes(u))));
      log.push(`${p.id}: sources ${r.before} -> ${r.after}`);
    }
    if ((p.removeUncertain && p.removeUncertain.length) || (p.addUncertain && p.addUncertain.length)) {
      const rm = p.removeUncertain || [];
      const removed = [];
      const r = editArray(p.id, 'uncertain', (a) => {
        const kept = a.filter((u) => {
          const hit = rm.some((x) => u === x || u.startsWith(x));
          if (hit) removed.push(u);
          return !hit;
        });
        return kept.concat((p.addUncertain || []).filter((u) => !kept.includes(u)));
      });
      const missed = rm.filter((x) => !removed.some((u) => u === x || u.startsWith(x)));
      log.push(`${p.id}: uncertain ${r.before} -> ${r.after}` + (missed.length ? `  (no match: ${missed.join(' | ')})` : ''));
    }
  } catch (err) {
    errors++;
    log.push(`!! ${p.id}: ${err.message}`);
  }
}

// The file must still evaluate, and every patched id must still be present.
const win = {};
Function('window', src)(win);
const data = win.HORSES || win.LOCATIONS;
if (!data) throw new Error('file no longer defines HORSES/LOCATIONS');
console.log(log.join('\n'));
console.log(`entries: ${data.length}; errors: ${errors}${dry ? ' (dry run, not written)' : ''}`);
if (!dry && !errors) fs.writeFileSync(file, src);
process.exitCode = errors ? 1 : 0;
