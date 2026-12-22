// Builds the static site into dist/ for GitHub Pages. No dependencies.
// - checks the animal files and lists them in dist/animals/list.json, so a new file in src/animals/ is in the game right away
// - copies src/ to dist/
// - stamps dist/sw.js with a version (git commit or time) and the list of files to cache offline
// - writes the same version into dist/index.html (shown in the How to play dialog)
// - adds preload links for the animal list and files to dist/index.html, so a first visit downloads them with the page
// - adds a script for every language file in src/lang/ to dist/index.html, right after js/i18n.js (English first)
// - adds .nojekyll so GitHub Pages serves every file as-is
import { cpSync, rmSync, readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { execSync } from 'node:child_process';
import { animalFiles, checkAnimals } from './animals.mjs';
import { langFiles, checkLangs } from './langs.mjs';

const root = new URL('..', import.meta.url).pathname;
const src = join(root, 'src');
const dist = join(root, 'dist');

const errors = [...checkAnimals(src).errors, ...checkLangs(src).errors];
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }

rmSync(dist, { recursive: true, force: true });
cpSync(src, dist, { recursive: true });
const animals = animalFiles(src);
writeFileSync(join(dist, 'animals/list.json'), JSON.stringify(animals));

const walk = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
const assets = ['./', ...walk(dist)
  .map((p) => relative(dist, p).split(sep).join('/'))
  .filter((p) => p !== 'sw.js' && !p.startsWith('.'))
  .sort()];

let version = process.env.GITHUB_SHA ? process.env.GITHUB_SHA.slice(0, 8) : '';
if (!version) {
  try { version = execSync('git rev-parse --short HEAD', { cwd: root, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch {}
}
version = `${version || 'local'}-${Date.now().toString(36)}`;

const swPath = join(dist, 'sw.js');
const sw = readFileSync(swPath, 'utf8')
  .replace("const VERSION = '__VERSION__';", `const VERSION = ${JSON.stringify(version)};`)
  .replace('const ASSETS = __ASSETS__;', `const ASSETS = ${JSON.stringify(assets, null, 2)};`);
if (sw.includes('__VERSION__;') || sw.includes('= __ASSETS__')) throw new Error('sw.js placeholders were not replaced');
writeFileSync(swPath, sw);

const pagePath = join(dist, 'index.html');
const page = readFileSync(pagePath, 'utf8');
if (!page.includes('<span id="ver" dir="ltr">dev</span>')) throw new Error('index.html has no version placeholder');
if (!page.includes('</head>')) throw new Error('index.html has no </head>');
const I18N = '<script src="js/i18n.js" defer></script>';
if (!page.includes(I18N)) throw new Error('index.html has no js/i18n.js script');
// js/themes.js fetches the list and then adds the animal scripts. Preloading them here starts both downloads
// while the page is still loading instead of one after the other once the scripts have run.
// crossorigin makes the list's preload match fetch() (mode cors), so the browser reuses it instead of fetching twice.
const preload = ['<link rel="preload" href="animals/list.json" as="fetch" crossorigin>',
  ...animals.map((f) => `<link rel="preload" href="animals/${f}" as="script">`)].join('\n');
// each language file calls addLang(), which js/i18n.js defines, so they come right after it
const langs = langFiles(src).map((f) => `<script src="lang/${f}" defer></script>`).join('\n');
writeFileSync(pagePath, page.replace('<span id="ver" dir="ltr">dev</span>', `<span id="ver" dir="ltr">${version}</span>`).replace('</head>', `${preload}\n</head>`).replace(I18N, `${I18N}\n${langs}`));
writeFileSync(join(dist, '.nojekyll'), '');

if (!existsSync(join(dist, 'index.html'))) throw new Error('dist/index.html missing');
console.log(`Built dist/ (version ${version}, ${assets.length} files cached for offline use)`);
