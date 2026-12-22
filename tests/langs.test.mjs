// The language check (scripts/langs.mjs): the game's languages pass, and each kind of mistake in docs/adding-a-language.md
// ("When the check says no") is caught with its message. No browser needed.
import { readFileSync, writeFileSync, rmSync, mkdtempSync, cpSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { root, reporter } from './lib.mjs';
import { checkLangs } from '../scripts/langs.mjs';

const t = reporter();
// a copy of src/ to change
const src = join(mkdtempSync(join(tmpdir(), 'sleepy-langs-')), 'src');
cpSync(join(root, 'src'), src, { recursive: true });
const ar = readFileSync(join(src, 'lang/ar.js'), 'utf8'), en = readFileSync(join(src, 'lang/en.js'), 'utf8'), page = readFileSync(join(src, 'index.html'), 'utf8');
// changes one file, checks, and puts it back
const check = (file, change) => {
  const p = join(src, file), was = readFileSync(p, 'utf8');
  writeFileSync(p, change(was));
  try { return checkLangs(src); } finally { writeFileSync(p, was); }
};

try {
  const real = checkLangs(join(root, 'src'));
  t.ok('the game\'s languages pass', !real.errors.length && real.count >= 2, real.errors.join('\n'));

  // [what is wrong, file, change, words the message must have]
  const cases = [
    ['a missing text', 'lang/ar.js', (s) => s.replace(/\n\s*'new': '[^']*',/, ''), "is missing 1 text:\n  'new': \"New game\""],
    ['a misspelled key', 'lang/ar.js', (s) => s.replace("'hint.go.left':", "'hint.go.lft':"), 'unknown text "hint.go.lft"'],
    ['a placeholder the game does not fill in', 'lang/ar.js', (s) => s.replace("'book.row': '{n} من {total}'", "'book.row': '{n} من {all}'"), '"book.row" uses {all}'],
    ['a tag the English does not have', 'lang/ar.js', (s) => s.replace("'pick': 'اختر شخصيتك'", "'pick': '<i>اختر</i> شخصيتك'"), '"pick" has <i>'],
    ['an animal without its words', 'lang/ar.js', (s) => s.replace(/\n    fox: \{[\s\S]*?\] \},/, ''), 'animals.fox is missing'],
    ['an animal text without {goal}', 'lang/ar.js', (s) => s.replace('هل تستطيع الوصول إلى {goal}؟\',\n      names: [\'ثلجي\'', "هل تستطيع؟',\n      names: ['ثلجي'"), 'animals.bunny needs sub'],
    ['an animal with too few names', 'lang/ar.js', (s) => s.replace("'سحابي', 'قزحي'", "'سحابي'"), 'animals.bunny needs names: 10 words'],
    ['two levels with the same name', 'lang/ar.js', (s) => s.replace("['ثلجي', 'وردي'", "['وردي', 'وردي'"), 'animals.bunny: two levels have the same name'],
    ['words for an animal that does not exist', 'lang/ar.js', (s) => s.replace('  animals: {', "  animals: {\n    cat: { one: 'قطة', many: 'قطط', sub: '{goal}', names: [] },"), 'animals.cat: there is no animal file'],
    ['a top level without a name', 'lang/ar.js', (s) => s.replace(/Diamond: \['ماسي', 'ماسية'\],? ?/, ''), 'tops needs a name for the top level "Diamond"'],
    ['a code that differs from the file name', 'lang/ar.js', (s) => s.replace("code: 'ar'", "code: 'arabic'"), "code must be 'ar'"],
    ['a misspelled field', 'lang/ar.js', (s) => s.replace('  dir: ', '  direction: '), 'unknown field "direction"'],
    ['a direction that is not ltr or rtl', 'lang/ar.js', (s) => s.replace("dir: 'rtl'", "dir: 'right'"), "dir must be 'ltr' or 'rtl'"],
    ['a file that does not run', 'lang/ar.js', (s) => s.replace('addLang({', 'addLang({{'), 'does not run'],
    ['English giving a key the page already has', 'lang/en.js', (s) => s.replace("'stop': 'Stop',", "'stop': 'Stop',\n    'new': 'New game',"), '"new" is already the page\'s own words in index.html'],
    ['one key for two different texts on the page', 'index.html', (s) => s.replace('data-i18n="moves">Moves', 'data-i18n="best">Moves'), 'the key "best" is used for two different texts'],
  ];
  for (const [what, file, change, want] of cases) {
    const r = check(file, change), msg = r.errors.join('\n');
    t.ok(`caught: ${what}`, msg.includes(want), msg || '(no message)');
  }
  // a new text on the page must be translated before the check passes
  const r = check('index.html', (s) => s.replace('<h3 data-i18n="credits.sounds">Sounds</h3>', '<h3 data-i18n="credits.sounds">Sounds</h3><p data-i18n="credits.thanks">Thank you!</p>'));
  t.ok('a new text on the page needs a translation in every language', r.errors.some((e) => e.includes("'credits.thanks': \"Thank you!\"")), r.errors.join('\n'));
  t.ok('the copies were put back', readFileSync(join(src, 'lang/ar.js'), 'utf8') === ar && readFileSync(join(src, 'lang/en.js'), 'utf8') === en && readFileSync(join(src, 'index.html'), 'utf8') === page);
} finally {
  rmSync(join(src, '..'), { recursive: true, force: true });
}
t.done();
