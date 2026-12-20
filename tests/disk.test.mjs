// Opened straight from disk, src/index.html can't load the animal list, so it shows a friendly message instead of breaking.
import { join } from 'node:path';
import { root, reporter, chrome, until } from './lib.mjs';

const t = reporter(), br = await chrome();
try {
  const p = await br.tab({ w: 390, h: 844, stub: null });
  await p.send('Page.navigate', { url: 'file://' + join(root, 'src/index.html') });
  const msg = await until(() => p.ev("document.getElementById('msg').classList.contains('show')&&document.getElementById('mt').textContent"), 'the message');
  t.ok('from disk it says "No animals found" and how to start the game', msg === 'No animals found' && /npm run dev/.test(await p.ev("document.getElementById('ms').textContent")), msg);
  t.ok('from disk the picker is empty', await p.ev("document.querySelectorAll('#pick button').length") === 0);
  t.ok('no page errors', !p.errs.length, p.errs.join());
  p.close();
} catch (e) { t.ok('test ran to the end', false, e.stack); }
finally { await br.close(); t.done(); }
