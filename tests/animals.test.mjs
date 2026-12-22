// The animal check (scripts/animals.mjs): the cat from docs/adding-an-animal.md passes, and each kind of mistake
// in "When the check says no" is caught with its message. A new top level in TOPS passes for every animal, and a broken one is caught.
// No browser needed.
import { readFileSync, writeFileSync, rmSync, mkdtempSync, cpSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { root, reporter } from './lib.mjs';
import { checkAnimals } from '../scripts/animals.mjs';

const t = reporter();
const guide = readFileSync(join(root, 'docs/adding-an-animal.md'), 'utf8');
const cat = guide.match(/```js\n(\/\* Cats\.[\s\S]*?)```/)?.[1];
t.ok('the guide has the example cat', !!cat);

// a copy of src/ to add animal files to
const src = join(mkdtempSync(join(tmpdir(), 'sleepy-animals-')), 'src');
cpSync(join(root, 'src'), src, { recursive: true });
const check = (file, code) => { const p = join(src, 'animals', file); writeFileSync(p, code); try { return checkAnimals(src); } finally { rmSync(p); } };

try {
  const real = checkAnimals(join(root, 'src'));
  t.ok('every animal in the game passes', !real.errors.length && real.count >= 8, real.errors.join('\n'));
  const good = check('cat.js', cat);
  t.ok("the guide's cat passes and joins the game", !good.errors.length && good.count === real.count + 1, good.errors.join('\n'));

  // [what is wrong, file name, change to the cat, words the message must have]
  const cases = [
    ['the id differs from the file name', 'kitten.js', (s) => s, "id must be 'kitten', the same as the file name"],
    ['a file name with capitals', 'Cat.js', (s) => s, 'may only use small letters and dashes'],
    ['a misspelled option', 'cat.js', (s) => s.replace('names:', 'nmaes:'), 'unknown option "nmaes"'],
    ['only 9 names', 'cat.js', (s) => s.replace("'Socks',", ''), 'needs 10 names, one per level (found 9)'],
    ['names for more levels than there are', 'cat.js', (s) => s.replace("'Rainbow'],", "'Rainbow'," + Array.from({ length: 12 }, (_, i) => `'Extra${i}'`).join(',') + '],'), 'extra names rename them for this animal'],
    ['two levels with the same name', 'cat.js', (s) => s.replace("'Ginger'", "'Socks'"), 'every level needs its own name'],
    ['a picker name that is too long', 'cat.js', (s) => s.replace("many:'Cats'", "many:'Cats and kittens'"), 'many is too long'],
    ['a picker name another animal uses', 'cat.js', (s) => s.replace("many:'Cats'", "many:'Bears'"), 'many "Bears" is already used by bear'],
    ['a missing page color', 'cat.js', (s) => s.replace("cell:'#fbe5dc',", ''), 'vars needs these page colors as hex'],
    ['a button color white words are hard to read on', 'cat.js', (s) => s.replace("acc:'#ca4773'", "acc:'#f2994a'"), 'vars.acc #f2994a is too light'],
    ['a Hint color white words are hard to read on', 'cat.js', (s) => s.replace("ok:'#198663'", "ok:'#4cd9a0'"), 'vars.ok #4cd9a0 is too light'],
    ['a page color too dark for the grey words', 'cat.js', (s) => s.replace("bg1:'#fff5f0'", "bg1:'#8a8a8a'"), 'vars.bg1 #8a8a8a is too dark'],
    ['a color set without the tile color', 'cat.js', (s) => s.replace("['#a7adba','#f5b6c8','#ffd43b','#f2f4f8']", "['#a7adba','#f5b6c8','#ffd43b']"), 'pal, level 4: the 4th color is the tile background'],
    ['a color that is not a color', 'cat.js', (s) => s.replace("'#ffd8c2'", "'peachy'"), 'pal, level 2: "peachy" is not a color'],
    ['a gradient that does not exist', 'cat.js', (s) => s.replace("'url(#rainbow)'", "'url(#silver)'"), 'is not a color'],
    ['no colors for the top levels', 'cat.js', (s) => s.replace(/ top:t=>.*\n/, ''), 'needs top(t), which gives the colors of the top levels ('],
    ['top colors without the tile color', 'cat.js', (s) => s.replace('top:t=>[t.coat,t.blush,t.spark,t.tile]', 'top:t=>[t.coat,t.blush,t.spark]'), 'top, level 11 (King): the 4th color is the tile background'],
    ['a text that does not name the goal', 'cat.js', (s) => s.replace("many:'Cats',", "many:'Cats',sub:'Can you reach the diamond cat?',"), 'sub must name the goal with {goal}'],
    ['no draw', 'cat.js', (s) => s.replace('draw(lv,[fur,pink,acc],t){', 'drew(lv,[fur,pink,acc],t){'), 'needs draw(lv,colors,t)'],
    ['draw returns nothing', 'cat.js', (s) => s.replace('return `<g class="hd">', 'void `<g class="hd">'), 'draw, level 1: returns nothing'],
    ['draw uses a missing color', 'cat.js', (s) => s.replace('fill="${pink}"/></g>', 'fill="${pink.x}"/></g>'), 'contains "undefined"'],
    ['a tag that is not closed', 'cat.js', (s) => s.replace('<g class="hd">', '<g class="hd"><g>'), 'not closed or opened correctly'],
    ['two levels that look the same', 'cat.js', (s) => s.replace('draw(lv,[fur,pink,acc],t){', 'draw(lv,[fur,pink,acc],t){lv=Math.min(lv,2);t=null;fur=pink=acc="#999";'), 'look exactly the same'],
    ['a size out of range', 'cat.js', (s) => s.replace('names:', 'size:lv=>120,names:'), 'must be 30 to 100'],
    ['css that changes other animals', 'cat.js', (s) => s.replace('& .el{', '.el{'), 'must start with &'],
    ['css for a part no drawing has', 'cat.js', (s) => s.replace('& .er{', '& .tail{'), 'no drawing has a part with class "tail"'],
    ['an unknown move', 'cat.js', (s) => s.replace('animation:wobble', 'animation:wigglez'), 'unknown animation in "animation:wigglez'],
    ['a move name that already exists', 'cat.js', (s) => s.replace(/tilt/g, 'wobble'), 'the animation "wobble" already exists'],
    ['a missing }', 'cat.js', (s) => s.replace('85%{transform:rotate(3deg)}}', '85%{transform:rotate(3deg)}'), 'missing or extra { or }'],
    ['no sound at all', 'cat.js', (s) => s.replace(/,\n \/\/ a short meow[^\n]*\n voice\([^\n]*\n/, '\n'), 'needs a sound'],
    ['a silent voice', 'cat.js', (s) => s.replace(/voice\(t,p\)\{.*\}$/m, 'voice(t,p){}'), 'voice is silent at level 1'],
    ['a recording without credit', 'cat.js', (s) => s.replace('voice(t,p)', "sound:'assets/sounds/bear.mp3',voice(t,p)"), 'a recording needs credit'],
    ['a recording that does not exist', 'cat.js', (s) => s.replace('voice(t,p)', "sound:'assets/sounds/cat.mp3',credit:'Me, CC0',voice(t,p)"), 'src/assets/sounds/cat.mp3 does not exist'],
    ['a file that does not run', 'cat.js', (s) => s.replace('addAnimal({', 'addAnimal({{'), 'does not run'],
    ['a file that adds two animals', 'cat.js', (s) => s + '\naddAnimal({id:"cat"});', 'must call addAnimal({...}) once (found 2)'],
  ];
  for (const [what, file, change, want] of cases) {
    const code = change(cat);
    if (code === cat && file === 'cat.js') { t.ok(`${what}: the test changes the cat`, false, 'the change found nothing to replace; update the test'); continue; }
    const r = check(file, code), msg = r.errors.join('\n');
    t.ok(`${what}: caught with a clear message`, msg.includes(want), msg || 'no message at all');
  }

  // ---- the top levels (TOPS in js/top-levels.js): one more entry adds a level to every animal, and a broken entry is caught
  const levelsFile = join(src, 'js/top-levels.js'), levels = readFileSync(levelsFile, 'utf8');
  // the number the added level gets: one more than the levels there are (10 own, plus one per TOPS entry)
  const next = 10 + levels.match(/const\s+TOPS\s*=\s*\[([\s\S]*?)\n\];/)[1].match(/\bname\s*:/g).length + 1;
  const STAR = "{name:'Star',coat:'url(#ocean)',solid:'#e5dbff',tile:'#f3f0ff',pale:'#ffffff',blush:'#ffc0d6',mid:'#b197fc',deep:'#6741d9',spark:'#9775fa',glow:'#b197fc',crown:'#e5dbff',gem:'diamond',ink:'#5f3dc4',night:'#b197fc'},";
  const withTop = (entry, run = () => checkAnimals(src)) => {
    const s = levels.replace(/(const\s+TOPS\s*=\s*\[[\s\S]*?\n)\];/, `$1 ${entry}\n];`);
    if (s === levels) throw Error('TOPS not found in js/top-levels.js; update the test');
    writeFileSync(levelsFile, s); try { return run(); } finally { writeFileSync(levelsFile, levels); }
  };
  let r = withTop(STAR);
  t.ok('a new level, one entry in TOPS: every animal in the game passes with it', !r.errors.length && r.count === real.count, r.errors.join('\n'));
  r = withTop(STAR, () => check('cat.js', cat));
  t.ok("a new level: the guide's cat passes with it too", !r.errors.length, r.errors.join('\n'));
  for (const [what, entry, want] of [
    ['a level without a gem', STAR.replace("gem:'diamond',", ''), `level ${next} (Star): gem must be one of ruby, diamond`],
    ['a level with a name used before', STAR.replace("'Star'", "'King'"), 'the name is used twice'],
    ['a level with a color missing', STAR.replace("mid:'#b197fc',", ''), `level ${next} (Star): mid must be a color`],
    ['a goal name too light to read', STAR.replace("ink:'#5f3dc4'", "ink:'#b197fc'"), "the goal's name (ink #b197fc in TOPS) is hard to read"],
    ['a goal name too dark for Nightmare', STAR.replace("night:'#b197fc'", "night:'#5f3dc4'"), "the goal's night color #5f3dc4 is hard to read on the Nightmare page"],
  ]) {
    const msg = withTop(entry).errors.join('\n');
    t.ok(`${what}: caught with a clear message`, msg.includes(want), msg || 'no message at all');
  }
} finally {
  rmSync(join(src, '..'), { recursive: true, force: true });
  t.done();
}
