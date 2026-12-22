// npm run test:linux: runs npm test on Linux in Docker, close to GitHub CI, so Linux-only failures (like font widths) show up before a push.
//   npm run test:linux             all tests
//   npm run test:linux -- i18n     only the files whose names contain these words, like npm test
// The image (scripts/linux/Dockerfile: Debian, Node from .nvmrc, Chromium, the fonts of a GitHub Ubuntu runner) is built once and
// tagged with a hash of the Dockerfile and .nvmrc, so it is rebuilt only when one of them changes. Debian's Chromium runs natively on
// Apple Silicon; Google Chrome is amd64 only and much slower under emulation. The repo is mounted read-only and copied inside the
// container, so the host's dist/ is never replaced by a Linux build. The screenshots come back to test-results/linux/.
// Needs Docker (Docker Desktop on a Mac). TEST_JOBS is passed on, like CI=true and GITHUB_SHA, which CI sets too.
import { readFileSync, rmSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync, execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const root = new URL('..', import.meta.url).pathname, dir = join(root, 'scripts/linux'), out = join(root, 'test-results/linux');
const die = (m) => { console.error(m); process.exit(1); };
const docker = (args, opts = {}) => spawnSync('docker', args, { encoding: 'utf8', ...opts });

const info = docker(['info', '--format', '{{.ServerVersion}}']);
if (info.error?.code === 'ENOENT') die('Docker is not installed. Install Docker Desktop (https://www.docker.com/products/docker-desktop/) and run this again.');
if (info.status) die(`Docker is not running. Start it (on a Mac: open -a Docker), wait until "docker info" works, and run this again.\n${info.stderr.trim()}`);

const node = readFileSync(join(root, '.nvmrc'), 'utf8').trim();
const hash = createHash('sha256').update(readFileSync(join(dir, 'Dockerfile'))).update(node).digest('hex').slice(0, 12);
const image = `sleepy-2048-test:${hash}`;
if (docker(['image', 'inspect', image]).status) {
  console.log(`Building the test image ${image} (Node ${node}, Chromium, fonts). This takes a minute or two, once.`);
  if (docker(['build', '--build-arg', `NODE=${node}`, '-t', image, dir], { stdio: 'inherit' }).status) die('Building the test image failed.');
}

let sha = ''; try { sha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch {}
rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
// copies the working tree (with changes not yet committed) without git, other worktrees or the Mac's build, runs the tests, brings the screenshots back
const sh = 'tar -C /repo --exclude=./.git --exclude=./.claude --exclude=./dist --exclude=./test-results --exclude=./node_modules -cf - . | tar -xf - '
  + '&& node scripts/test.mjs "$@"; c=$?; [ -d test-results ] && cp -R test-results/. /out/; exit $c';
// --cpus=4 like a GitHub runner, so npm test runs 2 files at once as on CI (TEST_JOBS changes that).
// --shm-size: Docker's 64 MB /dev/shm is too small for Chrome on big pages; --init stops leftover Chrome processes at the end
const args = ['run', '--rm', '--init', '--cpus=4', '--shm-size=1g', '-v', `${root}:/repo:ro`, '-v', `${out}:/out`, '-e', `GITHUB_SHA=${sha}`,
  ...(process.env.TEST_JOBS ? ['-e', `TEST_JOBS=${process.env.TEST_JOBS}`] : []), image, 'sh', '-c', sh, 'sh', ...process.argv.slice(2)];
const r = docker(args, { stdio: 'inherit' });
console.log(`Screenshots from Linux: ${out}`);
process.exit(r.status ?? 1);
