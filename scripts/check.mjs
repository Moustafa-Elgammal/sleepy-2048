// Quick checks used locally and in CI. No dependencies.
// 1. every JS file parses   2. manifest is valid JSON with the required fields
// 3. every local file referenced from index.html and the manifest exists
// 4. no external URLs in src (the game must work offline and load nothing from other sites);
//    plain links that the player taps, <a href="https://...">, are fine because they load nothing
// 5. every animal in src/animals/ has what it needs (scripts/animals.mjs)
// 6. every recording and font is listed in CREDITS.md
// 7. every language in src/lang/ has every text and the words of every animal (scripts/langs.mjs)
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';
import { execFileSync } from 'node:child_process';
import { checkAnimals } from './animals.mjs';
import { checkLangs } from './langs.mjs';

const src = new URL('../src', import.meta.url).pathname;
const errors = [];
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const files = walk(src);

for (const f of files.filter((f) => extname(f) === '.js')) {
  try { execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }); }
  catch (e) { errors.push(`Syntax error in ${f}:\n${e.stderr}`); }
}

let manifest = {};
try { manifest = JSON.parse(readFileSync(join(src, 'manifest.webmanifest'), 'utf8')); }
catch (e) { errors.push(`manifest.webmanifest is not valid JSON: ${e.message}`); }
for (const k of ['name', 'short_name', 'start_url', 'display', 'icons']) if (!manifest[k]) errors.push(`manifest is missing "${k}"`);
const sizes = (manifest.icons || []).map((i) => i.sizes);
if (!sizes.includes('192x192') || !sizes.includes('512x512')) errors.push('manifest needs 192x192 and 512x512 icons');

const html = readFileSync(join(src, 'index.html'), 'utf8');
const refs = [...html.matchAll(/(?:src|href)="([^"#:]+)"/g)].map((m) => m[1]);
for (const r of [...refs, ...(manifest.icons || []).map((i) => i.src)]) {
  if (!existsSync(join(src, r))) errors.push(`Missing file referenced as "${r}"`);
}

for (const f of files.filter((f) => ['.js', '.css', '.html', '.webmanifest'].includes(extname(f)))) {
  const text = readFileSync(f, 'utf8').replace(/<a\s+href="https:\/\/[^"]*"/g, '<a');
  const ext = text.match(/(?:(?:src|href)\s*=|url\(|fetch\()\s*["']?https?:\/\//);
  if (ext) errors.push(`External URL in ${f} (keep everything local): ${ext[0]}`);
}

const animals = checkAnimals(src);
errors.push(...animals.errors);
const langs = checkLangs(src);
errors.push(...langs.errors);

const credits = readFileSync(join(src, '../CREDITS.md'), 'utf8');
for (const f of readdirSync(join(src, 'assets/sounds')).filter((f) => !f.startsWith('.'))) {
  if (!credits.includes(`\`${f}\``)) errors.push(`Recording src/assets/sounds/${f} is not listed in CREDITS.md (add its source, author and license)`);
}
for (const f of readdirSync(join(src, 'assets/fonts')).filter((f) => /\.(woff2?|ttf|otf)$/.test(f))) {
  if (!credits.includes(`\`${f}\``)) errors.push(`Font src/assets/fonts/${f} is not listed in CREDITS.md (add its source, author and license, and its license file next to it)`);
}

if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`All checks passed (${files.length} files, ${animals.count} animals, ${langs.count} languages).`);
