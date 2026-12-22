// The animal check (scripts/animals.mjs): the cat from docs/adding-an-animal.md passes, and each kind of mistake
// in "When the check says no" is caught with its message. No browser needed.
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
    ['only 11 names', 'cat.js', (s) => s.replace("'Socks',", ''), 'needs 12 names, one per level (found 11)'],
    ['two levels with the same name', 'cat.js', (s) => s.replace("'Ginger'", "'Socks'"), 'every level needs its own name'],
    ['a picker name that is too long', 'cat.js', (s) => s.replace("many:'Cats'", "many:'Cats and kittens'"), 'many is too long'],
    ['a picker name another animal uses', 'cat.js', (s) => s.replace("many:'Cats'", "many:'Bears'"), 'many "Bears" is already used by bear'],
    ['a missing page color', 'cat.js', (s) => s.replace("cell:'#fbe5dc',", ''), 'vars needs these page colors as hex'],
    ['a button color white words are hard to read on', 'cat.js', (s) => s.replace("acc:'#ca4773'", "acc:'#f2994a'"), 'vars.acc #f2994a is too light'],
    ['a Hint color white words are hard to read on', 'cat.js', (s) => s.replace("ok:'#198663'", "ok:'#4cd9a0'"), 'vars.ok #4cd9a0 is too light'],
    ['a page color too dark for the grey words', 'cat.js', (s) => s.replace("bg1:'#fff5f0'", "bg1:'#8a8a8a'"), 'vars.bg1 #8a8a8a is too dark'],
    ['a color set without the tile color', 'cat.js', (s) => s.replace("['#a7adba','#f5b6c8','#ffd43b','#f2f4f8']", "['#a7adba','#f5b6c8','#ffd43b']"), 'pal, level 4: the 4th color is the tile background'],
    ['a color that is not a color', 'cat.js', (s) => s.replace("'#ffd8c2'", "'peachy'"), 'pal, level 2: "peachy" is not a color'],
    ['a gradient that does not exist', 'cat.js', (s) => s.replace("'url(#gold)'", "'url(#silver)'"), 'is not a color'],
    ['no draw', 'cat.js', (s) => s.replace('draw(lv,[fur,pink,acc]){', 'drew(lv,[fur,pink,acc]){'), 'needs draw(lv,colors)'],
    ['draw returns nothing', 'cat.js', (s) => s.replace('return `<g class="hd">', 'void `<g class="hd">'), 'draw, level 1: returns nothing'],
    ['draw uses a missing color', 'cat.js', (s) => s.replace('fill="${pink}"/></g>', 'fill="${pink.x}"/></g>'), 'contains "undefined"'],
    ['a tag that is not closed', 'cat.js', (s) => s.replace('<g class="hd">', '<g class="hd"><g>'), 'not closed or opened correctly'],
    ['two levels that look the same', 'cat.js', (s) => s.replace('draw(lv,[fur,pink,acc]){', 'draw(lv,[fur,pink,acc]){lv=Math.min(lv,2);fur=pink=acc="#999";'), 'look exactly the same'],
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
} finally {
  rmSync(join(src, '..'), { recursive: true, force: true });
  t.done();
}
