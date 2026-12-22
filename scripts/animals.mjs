// Finds and checks the animal files in src/animals/ (see "Add an animal" in DEVELOPMENT.md). No dependencies.
// - animalFiles: used by the build to write dist/animals/list.json, which js/themes.js reads to load every animal
// - checkAnimals: checks the top levels (TOPS in js/top-levels.js), then runs each file in a sandbox, draws every level, tries the sound,
//   and explains what is missing. The number of levels comes from js/top-levels.js (OWN and TOPS), so nothing here counts them.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';

const OPTIONS = ['id', 'one', 'many', 'title', 'order', 'vars', 'sub', 'win', 'names', 'pal', 'top', 'size', 'draw', 'css', 'sound', 'credit', 'voice'];
// what every top level (an entry in TOPS) needs, besides its name
const TOP_COLORS = ['coat', 'solid', 'tile', 'pale', 'blush', 'mid', 'deep', 'spark', 'glow', 'crown', 'ink', 'night'];
const PAGE_COLORS = ['bg1', 'bg2', 'panel', 'cell', 'acc', 'accd', 'ok', 'okd'];
const MAX_SOUND_KB = 100;
// WCAG 2 contrast: white words on acc and ok buttons, and small grey words on the page, need 4.5 to 1; the big title word needs 3 to 1
const MIN_TEXT = 4.5, MIN_TITLE = 3;

export const animalFiles = (src) => readdirSync(join(src, 'animals')).filter((f) => f.endsWith('.js')).sort();


const isText = (s) => typeof s === 'string' && s.trim() !== '';
const isHex = (c) => typeof c === 'string' && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c);
const isColor = (c) => isHex(c) || (typeof c === 'string' && /^rgba?\([\d., %]+\)$/.test(c));
const lum = (c) => { const h = c.length === 4 ? c.replace(/\w/g, '$&$&') : c; return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0); };
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const ratio = (n) => `${Math.floor(n * 100) / 100} to 1`;
const freeLicense = (s) => /CC0|public domain|CC[ -]BY(?![ -]*(NC|ND|SA))/i.test(s);

function svgProblem(svg) {
  if (!isText(svg)) return 'returns nothing (is a "return" missing?)';
  const bad = svg.match(/\b(undefined|NaN|Infinity|null)\b|\[object/);
  if (bad) return `contains "${bad[0]}", so a color or number is missing`;
  if (/<(script|image|foreignObject|use)\b|\son\w+=/i.test(svg)) return 'may only use plain shapes (no script, image, foreignObject, use or on... attributes)';
  const open = [];
  const rest = svg.replace(/<(\/?)([a-zA-Z]+)((?:\s+[\w:-]+="[^"<>]*")*)\s*(\/?)>/g, (_, end, tag, attrs, self) => {
    if (end) { if (open.pop() !== tag) open.push(`/${tag}`); } else if (!self) open.push(tag);
    return '';
  });
  if (/[<>]/.test(rest)) return `has a broken tag near "${rest.slice(Math.max(0, rest.search(/[<>]/) - 5)).trim().slice(0, 50)}"`;
  if (open.length) return `has a tag that is not closed or opened correctly: <${open.pop()}>`;
  return '';
}

export function checkAnimals(src) {
  const errors = [], used = { many: {}, keyframes: {} };
  const files = animalFiles(src);
  if (!files.length) errors.push('src/animals/ has no animal files');
  const shared = new Set([...readFileSync(join(src, 'css/animations.css'), 'utf8').matchAll(/@keyframes\s+([\w-]+)/g)].map((m) => m[1]));
  const levels = readFileSync(join(src, 'js/top-levels.js'), 'utf8'), themes = readFileSync(join(src, 'js/themes.js'), 'utf8');
  const i18n = readFileSync(join(src, 'js/i18n.js'), 'utf8'), english = readFileSync(join(src, 'lang/en.js'), 'utf8');
  const baseCss = readFileSync(join(src, 'css/base.css'), 'utf8');
  const mut = baseCss.match(/:root\{[^}]*--mut:(#[0-9a-f]{3,6})/i)?.[1] || '#5b6f8e';
  const night = [...(baseCss.match(/body\.hard\{([^}]*)\}/)?.[1] || '').matchAll(/--bg[12]:(#[0-9a-f]{3,6})/gi)].map((m) => m[1]);

  // A tiny stand-in for the browser: just enough for i18n.js with English, top-levels.js, themes.js, the drawings and the sounds.
  // (The animals' words in other languages are checked by scripts/langs.mjs.)
  const sandbox = (record = () => () => {}) => {
    const ctx = vm.createContext({ document: { querySelectorAll: () => [], documentElement: {}, body: { insertAdjacentHTML() {} }, head: { insertAdjacentHTML() {} }, getElementById: () => null, createElement: () => ({}) },
      Store: { get: (k, d) => d }, navigator: { languages: ['en'] }, fetch: () => new Promise(() => {}),
      tone: record('tone'), burst: record('burst') });
    vm.runInContext(i18n, ctx, { filename: 'i18n.js' });
    vm.runInContext(english, ctx, { filename: 'lang/en.js' });
    vm.runInContext(levels, ctx, { filename: 'top-levels.js' });
    vm.runInContext(themes, ctx, { filename: 'themes.js' });
    return ctx;
  };

  // ---- the top levels, the same for every animal
  const lv0 = sandbox(), OWN = vm.runInContext('OWN', lv0), TOPS = vm.runInContext('TOPS', lv0), LV = vm.runInContext('LV', lv0);
  const grads = vm.runInContext('Object.keys(GRAD)', lv0), gems = vm.runInContext('Object.keys(GEMS)', lv0);
  const isPaint = (c) => isColor(c) || grads.some((g) => c === `url(#${g})`);
  const goal = TOPS[TOPS.length - 1];
  {
    const terr = (m) => errors.push(`Top levels (TOPS in src/js/top-levels.js): ${m}`);
    if (!TOPS.length) terr('needs at least one top level: the last one is the goal');
    TOPS.forEach((t, i) => {
      const at = `level ${OWN + i + 1} (${isText(t.name) ? t.name : `entry ${i + 1}`})`;
      if (!isText(t.name)) terr(`${at} needs a name`);
      else if (TOPS.findIndex((u) => u.name === t.name) !== i) terr(`${at}: the name is used twice`);
      for (const k of TOP_COLORS) if (!isPaint(t[k])) terr(`${at}: ${k} must be a color (hex) or ${grads.map((g) => `url(#${g})`).join(', ')} (found ${t[k]})`);
      for (const k of ['solid', 'tile', 'ink', 'night']) if (isPaint(t[k]) && !isHex(t[k])) terr(`${at}: ${k} must be a hex color`);
      if (!gems.includes(t.gem)) terr(`${at}: gem must be one of ${gems.join(', ')} (found ${t.gem})`);
    });
    if (isHex(goal?.night)) for (const bg of night) if (contrast(goal.night, bg) < MIN_TEXT) terr(`the goal's night color ${goal.night} is hard to read on the Nightmare page ${bg} (contrast ${ratio(contrast(goal.night, bg))}, needs at least ${MIN_TEXT} to 1). Pick a lighter night.`);
  }

  for (const file of files) {
    const err = (m) => errors.push(`Animal src/animals/${file}: ${m}`);
    const id = file.slice(0, -3);
    if (!/^[a-z]+(-[a-z]+)*$/.test(id)) { err('the file name may only use small letters and dashes, like "polar-bear.js"'); continue; }

    const calls = [], sounds = [];
    const ctx = sandbox((name) => (...a) => { sounds.push([name, a]); });
    const run = (fn) => { ctx.__run = fn; return vm.runInContext('__run()', ctx, { timeout: 2000 }); };
    const LEVELS = Array.from({ length: LV }, (_, i) => i + 1), topOf = (lv) => (lv > OWN ? TOPS[lv - OWN - 1] : null);
    const add = ctx.addAnimal;
    ctx.addAnimal = (a) => { calls.push(a); };
    try { vm.runInContext(readFileSync(join(src, 'animals', file), 'utf8'), ctx, { filename: file, timeout: 2000 }); }
    catch (e) { err(`does not run: ${e.name}: ${e.message}`); continue; }
    const a = calls[0];
    if (calls.length !== 1 || !a || typeof a !== 'object') { err(`must call addAnimal({...}) once (found ${calls.length})`); continue; }

    // ---- names and texts
    for (const k of Object.keys(a)) if (!OPTIONS.includes(k)) err(`unknown option "${k}" (allowed: ${OPTIONS.join(', ')})`);
    if (a.id !== id) err(`id must be '${id}', the same as the file name`);
    if (!isText(a.many)) err('needs many, the name in the picker, like \'Cats\'');
    else {
      if (a.many.length > 12) err(`many is too long for the picker: "${a.many}" (12 letters at most)`);
      if (used.many[a.many]) err(`many "${a.many}" is already used by ${used.many[a.many]}`);
      used.many[a.many] = file;
    }
    if (typeof a.one !== 'string') err('needs one, the name of a single animal, like \'cat\'');
    else if (!a.one.trim() && !(isText(a.title) && isText(a.sub))) err('one may only be empty when title and sub are set');
    for (const k of ['title', 'sub', 'win']) if (a[k] !== undefined && !isText(a[k])) err(`${k} must be a text`);
    if (isText(a.sub) && !a.sub.includes('{goal}')) err(`sub must name the goal with {goal}, like "Can you reach the {goal}?", so it stays right when a level is added`);
    if (a.order !== undefined && !Number.isFinite(a.order)) err('order must be a number');
    let names = null;
    if (typeof a.names === 'function') {
      try { names = LEVELS.map((lv) => String(run(() => a.names(lv)))); } catch (e) { err(`names fails: ${e.message}`); }
      if (names && !names.every(isText)) { err('names(lv) must give a name for every level'); names = null; }
    } else if (!Array.isArray(a.names) || a.names.length < OWN || a.names.length > LV || !a.names.every(isText)) {
      const n = Array.isArray(a.names) ? a.names.filter(isText).length : 0;
      err(`needs ${OWN} names, one per level (found ${n})${n > OWN ? `. Levels ${OWN + 1} and up are named in TOPS in js/top-levels.js; extra names rename them for this animal, up to ${LV} in all` : ''}`);
    } else names = [...a.names, ...TOPS.slice(a.names.length - OWN).map((t) => t.name)];
    if (names && new Set(names).size !== names.length) err(`every level needs its own name (used twice: ${names.find((n, i) => names.indexOf(n) !== i)})`);

    // ---- colors
    const missing = PAGE_COLORS.filter((k) => !isHex(a.vars?.[k]));
    if (missing.length) err(`vars needs these page colors as hex, like '#ff8fab': ${missing.join(', ')}`);
    if (a.vars?.ov !== undefined && !isColor(a.vars.ov)) err('vars.ov must be a color');
    for (const k of Object.keys(a.vars || {})) if (![...PAGE_COLORS, 'ov'].includes(k)) err(`vars has an unknown color "${k}"`);
    // easy to read: the buttons have white words, and the page has small grey words and the title word in acc
    const v = a.vars || {};
    for (const k of ['acc', 'ok']) if (isHex(v[k]) && contrast(v[k], '#fff') < MIN_TEXT) err(`vars.${k} ${v[k]} is too light: white words on it are hard to read (contrast ${ratio(contrast(v[k], '#fff'))}, needs at least ${MIN_TEXT} to 1). Pick a darker ${k}, and keep ${k}d darker still.`);
    for (const k of ['bg1', 'bg2']) if (isHex(v[k])) {
      if (contrast(v[k], mut) < MIN_TEXT) err(`vars.${k} ${v[k]} is too dark: the small grey words on the page are hard to read (contrast ${ratio(contrast(v[k], mut))}, needs at least ${MIN_TEXT} to 1). Pick a lighter ${k}.`);
      else if (isHex(v.acc) && contrast(v.acc, '#fff') >= MIN_TEXT && contrast(v.acc, v[k]) < MIN_TITLE) err(`vars.acc ${v.acc} is hard to see on ${k} ${v[k]} in the title (contrast ${ratio(contrast(v.acc, v[k]))}, needs at least ${MIN_TITLE} to 1). Pick a darker acc.`);
    }
    if (isHex(goal?.ink)) for (const k of ['bg1', 'bg2']) if (isHex(v[k]) && contrast(goal.ink, v[k]) < MIN_TEXT) err(`the goal's name (ink ${goal.ink} in TOPS) is hard to read on ${k} ${v[k]} (contrast ${ratio(contrast(goal.ink, v[k]))}, needs at least ${MIN_TEXT} to 1). Pick a lighter ${k}, or a darker ink for every animal.`);
    let pal = null, palOk = Array.isArray(a.pal) && a.pal.length === OWN && a.pal.every(Array.isArray);
    if (!palOk) err(`pal needs ${OWN} color sets, one per level (found ${Array.isArray(a.pal) ? a.pal.length : 0})${Array.isArray(a.pal) && a.pal.length > OWN ? `. Levels ${OWN + 1} and up get their colors from top(t)` : ''}`);
    if (typeof a.top !== 'function') { palOk = false; err(`needs top(t), which gives the colors of the top levels (${TOPS.map((t) => t.name).join(', ')}) from t, like top:t=>[t.coat,t.blush,t.spark,t.tile]`); }
    else if (palOk) {
      try { pal = [...a.pal, ...TOPS.map((t) => run(() => a.top(t)))]; } catch (e) { palOk = false; err(`top fails: ${e.message}`); }
      if (pal && !pal.every(Array.isArray)) { palOk = false; err('top(t) must give a list of colors, like the sets in pal'); }
    }
    if (palOk) pal.forEach((set, i) => {
      const from = i < OWN ? 'pal' : 'top', at = `${from}, level ${i + 1}${i < OWN ? '' : ` (${TOPS[i - OWN].name})`}`;
      if (!isHex(set[3])) { palOk = false; err(`${at}: the 4th color is the tile background and must be a hex color`); }
      for (const c of set) if (c !== undefined && !isPaint(c)) { palOk = false; err(`${at}: "${c}" is not a color (use hex or ${grads.map((g) => `url(#${g})`).join(', ')})`); }
    });

    // ---- drawings
    let art = '';
    if (typeof a.draw !== 'function') err('needs draw(lv,colors,t), which returns the SVG shapes for a level');
    if (a.size !== undefined && typeof a.size !== 'function') err('size must be a function, like lv=>60+lv*3');
    if (typeof a.draw === 'function' && palOk) {
      const looks = [];
      for (const lv of LEVELS) {
        let svg;
        try { svg = run(() => a.draw(lv, pal[lv - 1], topOf(lv))); } catch (e) { err(`draw fails at level ${lv}: ${e.message}`); break; }
        const p = svgProblem(svg);
        if (p) { err(`draw, level ${lv}: ${p}`); break; }
        const ref = [...svg.matchAll(/url\(#([\w-]+)\)/g)].find((m) => !grads.includes(m[1]) && !svg.includes(`id="${m[1]}"`));
        if (ref) { err(`draw, level ${lv}: the gradient "${ref[1]}" does not exist (shared ones: ${grads.join(', ')})`); break; }
        const same = looks.indexOf(svg);
        if (same >= 0) { err(`levels ${same + 1} and ${lv} look exactly the same`); break; }
        looks.push(svg);
        art += svg;
      }
      if (typeof a.size === 'function') for (const lv of LEVELS) {
        let s; try { s = run(() => a.size(lv)); } catch (e) { err(`size fails at level ${lv}: ${e.message}`); break; }
        if (!(s >= 30 && s <= 100)) { err(`size at level ${lv} is ${s}, but must be 30 to 100 (percent of the tile)`); break; }
      }
    }

    // ---- animations
    if (a.css !== undefined) {
      const css = typeof a.css === 'string' ? a.css.replace(/\/\*[\s\S]*?\*\//g, '') : '';
      const own = [];
      const rules = css.replace(/@keyframes\s+([\w-]+)\s*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, (_, n) => { own.push(n); return ''; });
      if (!css.trim()) err('css must be a text with rules');
      for (const n of own) {
        const by = shared.has(n) ? 'css/animations.css' : used.keyframes[n];
        if (by) err(`css: the animation "${n}" already exists in ${by}, so pick another name`);
        used.keyframes[n] = file;
      }
      for (const [, sel, body] of rules.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
        for (const s of sel.split(',')) if (!/^&(?![\w-])/.test(s.trim())) err(`css: "${s.trim()}" must start with & so it only changes this animal`);
        if (art) for (const [, c] of sel.matchAll(/\.([\w-]+)/g)) if (!['glow', 'bf'].includes(c) && !new RegExp(`class="([^"]* )?${c}[ "]`).test(art)) err(`css: no drawing has a part with class "${c}"`);
        for (const [, v] of body.matchAll(/(?:^|;)\s*animation(?:-name)?\s*:([^;]*)/g)) {
          if (!v.trim().startsWith('none') && !v.split(/[\s,]+/).some((w) => shared.has(w) || own.includes(w))) err(`css: unknown animation in "animation:${v.trim()}" (shared ones are in css/animations.css)`);
        }
      }
      if (rules.replace(/[^{}]+\{[^{}]*\}/g, '').trim()) err('css has a missing or extra { or }');
    }

    // ---- sound
    if (a.sound === undefined && a.voice === undefined) err('needs a sound: a recording (sound and credit) or voice(t,p,L) made with tone() and burst()');
    if (a.sound !== undefined) {
      if (typeof a.sound !== 'string' || !/^assets\/sounds\/[\w-]+\.mp3$/.test(a.sound)) err('sound must look like \'assets/sounds/cat.mp3\'');
      else if (!existsSync(join(src, a.sound))) err(`the recording src/${a.sound} does not exist`);
      else {
        const kb = statSync(join(src, a.sound)).size / 1024, head = readFileSync(join(src, a.sound)).subarray(0, 3);
        if (kb > MAX_SOUND_KB) err(`the recording is ${Math.round(kb)} KB, but ${MAX_SOUND_KB} KB is the most (trim it to about a second)`);
        if (!(head.toString('latin1') === 'ID3' || (head[0] === 0xff && (head[1] & 0xe0) === 0xe0))) err(`src/${a.sound} is not an MP3 file`);
      }
      if (!isText(a.credit) || !freeLicense(a.credit)) err('a recording needs credit: who made it, where it is from and its free license (CC0, public domain or CC-BY)');
    } else if (a.credit !== undefined) err('credit is only for recordings, so it needs sound too');
    if (a.voice !== undefined) {
      if (typeof a.voice !== 'function') err('voice must be a function: voice(t,p,L){...}');
      else for (const lv of LEVELS) {
        sounds.length = 0;
        try { run(() => a.voice(1, (1.15 - (lv - 1) * 0.03) * 0.7, lv)); } catch (e) { err(`voice fails at level ${lv}: ${e.message}`); break; }
        if (!sounds.length) { err(`voice is silent at level ${lv} (use tone() or burst())`); break; }
        const ok = sounds.every(([n, [x, y, z, w, v]]) => n === 'tone'
          ? [y, z, w].every(Number.isFinite) && z > 0 && w > 0 && Array.isArray(v) && v.length > 0 && v.every(([dt, f]) => Number.isFinite(dt) && f > 0)
          : [x, y, z, w, v].every(Number.isFinite) && y > 0 && z > 0 && w > 0);
        if (!ok) { err(`voice passes a missing or zero number to tone() or burst() at level ${lv}`); break; }
      }
    }
    // the real addAnimal must accept it too
    if (!errors.some((e) => e.startsWith(`Animal src/animals/${file}:`))) {
      try { run(() => add(a)); vm.runInContext(`bfT(${JSON.stringify(id)},LV)`, ctx); } catch (e) { err(`cannot be added to the game: ${e.message}`); }
    }
  }
  return { errors, count: files.length };
}
