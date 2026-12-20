// npm test: builds dist/ and runs every tests/*.test.mjs, a few at a time, each in its own Node process
// (each browser test starts its own server and headless Chrome on free ports, so they don't get in each other's way).
//   npm test                   all tests
//   npm test -- stickers a11y  only the files whose names contain these words
// TEST_JOBS sets how many run at once, CHROME_PATH where Chrome is, and SKIP_BUILD=1 reuses the existing dist/.
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { availableParallelism } from 'node:os';

const root = new URL('..', import.meta.url).pathname, dir = join(root, 'tests');
if (typeof WebSocket === 'undefined') { console.error('npm test needs Node 22 or newer (it uses the built-in WebSocket).'); process.exit(1); }
const words = process.argv.slice(2);
const files = readdirSync(dir).filter((f) => f.endsWith('.test.mjs') && (!words.length || words.some((w) => f.includes(w)))).sort();
if (!files.length) { console.error(`No tests match: ${words.join(' ')}`); process.exit(1); }
if (!process.env.SKIP_BUILD) execFileSync(process.execPath, [join(root, 'scripts/build.mjs')], { stdio: 'inherit' });

const jobs = Math.max(1, Number(process.env.TEST_JOBS) || Math.min(4, Math.floor(availableParallelism() / 2) || 1));
const LIMIT = 5 * 60 * 1000; // a test file that hangs is stopped after 5 minutes
const results = [];

function run(file) {
  return new Promise((resolve) => {
    const start = Date.now(), child = spawn(process.execPath, [join(dir, file)], { cwd: root, env: process.env });
    let out = '';
    child.stdout.on('data', (b) => { out += b; }); child.stderr.on('data', (b) => { out += b; });
    const timer = setTimeout(() => { out += `\nFAIL stopped after ${LIMIT / 60000} minutes\n`; child.kill('SIGKILL'); }, LIMIT);
    child.on('close', (code) => {
      clearTimeout(timer);
      const secs = ((Date.now() - start) / 1000).toFixed(1), pass = (out.match(/^PASS /gm) || []).length, fail = (out.match(/^FAIL /gm) || []).length;
      const good = code === 0 && !fail;
      // passing files print one line; failing ones print everything
      console.log(`\n${good ? 'ok  ' : 'FAIL'} ${file}: ${pass} passed, ${fail} failed (${secs} s)`);
      if (!good) console.log(out.trimEnd().split('\n').map((l) => '    ' + l).join('\n'));
      results.push({ file, good, pass, fail });
      resolve();
    });
  });
}

const queue = [...files];
await Promise.all(Array.from({ length: Math.min(jobs, files.length) }, async () => { while (queue.length) await run(queue.shift()); }));
const bad = results.filter((r) => !r.good), total = results.reduce((n, r) => n + r.pass, 0);
console.log(`\n${bad.length ? `${bad.length} of ${results.length} test files failed: ${bad.map((r) => r.file).join(', ')}` : `All ${results.length} test files passed`} (${total} checks passed).`);
process.exit(bad.length ? 1 : 0);
