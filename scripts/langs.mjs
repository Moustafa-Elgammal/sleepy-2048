// Finds and checks the language files in src/lang/ (see docs/adding-a-language.md). No dependencies.
// - langFiles: used by the build to add a script for every language to dist/index.html (English first)
// - checkLangs: every language has every text (the page's data-i18n keys in index.html and the game's keys in lang/en.js),
//   with the same {placeholders} and tags as English, a name for every top level, and the words of every animal.
//   Then it writes every animal in every language, the way the game does, and looks for anything missing.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';

const FIELDS = ['code', 'name', 'dir', 'strings', 'look', 'bare', 'caps', 'tops', 'animals'];
const ANIMAL_FIELDS = ['one', 'many', 'title', 'sub', 'win', 'names', 'form'];
// texts about an animal get all of these, so a translation may use any of them (see aw() in js/game.js)
const WORDS = ['name', 'one', 'look', 'many', 'title'];

export const langFiles = (src) => {
  const dir = join(src, 'lang');
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => f.endsWith('.js')).sort((a, b) => (a === 'en.js' ? -1 : b === 'en.js' ? 1 : a < b ? -1 : 1));
};

const isText = (s) => typeof s === 'string' && s.trim() !== '';
const holes = (s) => new Set([...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]));
const tags = (s) => new Set([...s.matchAll(/<(\w+)/g)].map((m) => m[1].toLowerCase()));
const short = (s) => (s.length > 60 ? s.slice(0, 57) + '...' : s).replace(/\s+/g, ' ');

// the page's keys and their English words: data-i18n is an element's HTML, data-i18n-label its aria-label, data-i18n-title its title
export function pageTexts(html) {
  const out = {}, errors = [];
  for (const m of html.matchAll(/<(\w+)((?:\s+[\w-]+(?:="[^"]*")?)*)\s*\/?>/g)) {
    const [whole, tag, attrText] = m, attrs = Object.fromEntries([...attrText.matchAll(/([\w-]+)(?:="([^"]*)")?/g)].map((a) => [a[1], a[2] ?? '']));
    const add = (k, text) => {
      if (!isText(text)) errors.push(`index.html: the element with data-i18n "${k}" has no English words`);
      else if (k in out && out[k] !== text) errors.push(`index.html: the key "${k}" is used for two different texts ("${short(out[k])}" and "${short(text)}")`);
      out[k] = text;
    };
    if ('data-i18n' in attrs) {
      const start = m.index + whole.length, end = html.indexOf(`</${tag}>`, start);
      add(attrs['data-i18n'], html.slice(start, end).trim());
    }
    if ('data-i18n-label' in attrs) add(attrs['data-i18n-label'], attrs['aria-label']);
    if ('data-i18n-title' in attrs) add(attrs['data-i18n-title'], attrs.title);
  }
  return { texts: out, errors };
}

export function checkLangs(src) {
  const errors = [], files = langFiles(src);
  const page = pageTexts(readFileSync(join(src, 'index.html'), 'utf8'));
  errors.push(...page.errors);
  if (!files.includes('en.js')) return { errors: [...errors, 'src/lang/en.js is missing: English is the language every other one translates'], count: files.length };

  // A tiny stand-in for the browser: enough for i18n.js, the language files, themes.js and the animal files
  const ctx = vm.createContext({
    document: { querySelectorAll: () => [], documentElement: {}, body: { insertAdjacentHTML() {} }, head: { insertAdjacentHTML() {} }, getElementById: () => null, createElement: () => ({}) },
    Store: { get: (k, d) => d }, navigator: { languages: ['en'] }, fetch: () => new Promise(() => {}), tone: () => {}, burst: () => {},
  });
  const run = (file, name) => vm.runInContext(readFileSync(join(src, file), 'utf8'), ctx, { filename: name || file, timeout: 2000 });
  run('js/i18n.js');
  const langs = {};
  for (const f of files) {
    const err = (m) => errors.push(`Language src/lang/${f}: ${m}`), calls = [], real = ctx.addLang;
    ctx.addLang = (l) => { calls.push(l); real(l); };
    try { run(join('lang', f)); } catch (e) { err(`does not run: ${e.name}: ${e.message}`); continue; } finally { ctx.addLang = real; }
    const l = calls[0];
    if (calls.length !== 1 || !l || typeof l !== 'object') { err(`must call addLang({...}) once (found ${calls.length})`); continue; }
    const code = f.slice(0, -3);
    for (const k of Object.keys(l)) if (!FIELDS.includes(k)) err(`unknown field "${k}" (allowed: ${FIELDS.join(', ')})`);
    if (l.code !== code) err(`code must be '${code}', the same as the file name`);
    if (!/^[a-z]{2,3}(-[a-z0-9]+)*$/.test(code)) err('the file name must be a language code, like "ar.js" or "pt-br.js"');
    if (!isText(l.name)) err('needs name: the language\'s name in its own words, like "العربية"');
    if (l.dir !== undefined && l.dir !== 'ltr' && l.dir !== 'rtl') err(`dir must be 'ltr' or 'rtl' (found ${l.dir})`);
    if (!l.strings || typeof l.strings !== 'object') { err('needs strings: {key: text}'); continue; }
    if (l.look !== undefined && typeof l.look !== 'function') err('look must be a function (name, one) => text');
    if (l.bare !== undefined && typeof l.bare !== 'boolean') err('bare must be true or false');
    if (l.caps !== undefined && typeof l.caps !== 'boolean') err('caps must be true or false');
    langs[code] = { l, err };
  }
  const en = langs.en?.l;
  if (!en) return { errors, count: files.length };
  for (const k of Object.keys(en.strings)) if (k in page.texts) langs.en.err(`"${k}" is already the page's own words in index.html: change them there`);
  const english = { ...page.texts, ...en.strings };

  run('js/top-levels.js');
  run('js/themes.js');
  for (const f of readdirSync(join(src, 'animals')).filter((f) => f.endsWith('.js')).sort()) {
    try { run(join('animals', f)); } catch { /* scripts/animals.mjs explains a broken animal */ }
  }
  const OWN = vm.runInContext('OWN', ctx), LV = vm.runInContext('LV', ctx), TOPS = vm.runInContext('TOPS', ctx);
  const RAW = vm.runInContext('RAW', ctx), ids = Object.keys(RAW);

  for (const [code, { l, err }] of Object.entries(langs)) {
    if (code !== 'en') {
      // ---- texts: the same keys as English, with the same placeholders and tags
      const missing = Object.keys(english).filter((k) => !(k in l.strings));
      if (missing.length) err(`is missing ${missing.length} text${missing.length > 1 ? 's' : ''}:\n${missing.map((k) => `  '${k}': ${typeof english[k] === 'string' ? JSON.stringify(short(english[k])) : '(a function in lang/en.js)'}`).join('\n')}`);
      for (const [k, v] of Object.entries(l.strings)) {
        const e = english[k];
        if (e === undefined) { err(`unknown text "${k}" (not on the page or in lang/en.js; is it misspelled?)`); continue; }
        if (typeof v !== 'string' && typeof v !== 'function') { err(`"${k}" must be a text or a function`); continue; }
        if (typeof v === 'string' && !isText(v)) err(`"${k}" is empty`);
        if (typeof v !== 'string' || typeof e !== 'string') continue;
        const ok = holes(e), words = [...ok].some((h) => WORDS.includes(h));
        const bad = [...holes(v)].filter((h) => !ok.has(h) && !(words && WORDS.includes(h)));
        if (bad.length) err(`"${k}" uses {${bad.join('}, {')}}, which the game doesn't fill in here (English has ${ok.size ? `{${[...ok].join('}, {')}}` : 'none'})`);
        const extra = [...tags(v)].filter((t) => !tags(e).has(t));
        if (extra.length) err(`"${k}" has <${extra.join('>, <')}>, which the English doesn't`);
      }
      // ---- the top levels and the animals
      for (const t of TOPS) {
        const n = l.tops?.[t.name];
        if (n === undefined) err(`tops needs a name for the top level "${t.name}" (a word, or a list like ['ملك', 'ملكة'] when it changes with the animal)`);
        else if (!(isText(n) || (Array.isArray(n) && n.length && n.every(isText)))) err(`tops.${t.name} must be a word or a list of words`);
      }
      for (const id of Object.keys(l.animals || {})) if (!ids.includes(id)) err(`animals.${id}: there is no animal file src/animals/${id}.js`);
      for (const id of ids) {
        const w = l.animals?.[id], a = RAW[id], at = `animals.${id}`;
        if (!w) { err(`${at} is missing: give the ${a.many.toLowerCase()} their words (one, many, title, sub, names)`); continue; }
        for (const k of Object.keys(w)) if (!ANIMAL_FIELDS.includes(k)) err(`${at}: unknown field "${k}" (allowed: ${ANIMAL_FIELDS.join(', ')})`);
        if (!isText(w.many)) err(`${at} needs many: the name in the picker`);
        if (a.one && !isText(w.one)) err(`${at} needs one: the word for one ${a.one}`);
        if (w.title !== undefined && !isText(w.title)) err(`${at}: title must be a word`);
        if (!isText(w.sub) || !w.sub.includes('{goal}')) err(`${at} needs sub, the text beside the board, with {goal} where the goal's name goes`);
        if (w.form !== undefined && !(Number.isInteger(w.form) && w.form >= 0)) err(`${at}: form must be 0, 1, 2... (which word of a top level in tops)`);
        if (typeof a.names === 'function') { if (w.names !== undefined) err(`${at}: leave out names, the game writes them (${a.names(1)}, ${a.names(2)}...)`); }
        else if (!Array.isArray(w.names) || w.names.length < OWN || w.names.length > LV || !w.names.every(isText)) err(`${at} needs names: ${OWN} words, one per level (more rename the top levels for this animal)`);
      }
    }
    // ---- write every animal in this language, the way the game does
    try {
      vm.runInContext(`setLang(${JSON.stringify(code)});animalWords()`, ctx);
      for (const id of ids) {
        const x = vm.runInContext(`(()=>{const x=T[${JSON.stringify(id)}];return {names:x.names,looks:x.names.map((_,i)=>x.look(i+1)),labels:x.names.map((_,i)=>x.label(i+1)),many:x.many,title:x.title,sub:x.sub,win:x.win}})()`, ctx);
        const all = [x.many, x.title, x.sub, x.win, ...x.looks, ...x.labels].join(' ');
        if (/\bundefined\b|\[object|\{\w+\}/.test(all)) err(`animals.${id}: a word is missing ("${short(all.match(/\bundefined\b|\[object|\{\w+\}/)[0])}" in its words)`);
        if (new Set(x.looks).size !== x.looks.length) err(`animals.${id}: two levels have the same name (${x.looks.filter((n, i) => x.looks.indexOf(n) !== i).join(', ')})`);
      }
      const sample = { tops: 'A, B', goal: 'G', one: 'x', name: 'N', look: 'L', many: 'M', title: 'T', n: 1, total: 2, lv: 3 };
      for (const k of Object.keys(english)) {
        const s = vm.runInContext(`tx(${JSON.stringify(k)},${JSON.stringify(sample)})`, ctx);
        if (typeof s !== 'string' || /\bundefined\b/.test(s)) err(`"${k}" does not give a text`);
      }
    } catch (e) { err(`its words cannot be written: ${e.message}`); }
  }
  return { errors, count: files.length };
}
