// Windows (dialogs): the sticker book's Close stays at the top while it scrolls, a tap outside any window closes it,
// a tap inside keeps it open, Close and Escape work, and the board takes moves again afterwards.
import { browserTest, sleep, wait } from './lib.mjs';

await browserTest(async ({ ok, url, tab }) => {
  for (const [w, h, night] of [[360, 640, false], [390, 844, true], [844, 390, false], [1280, 800, false]]) {
    const p = await tab({ w, h }), n = `${w}x${h}${night ? ' Nightmare' : ''}`;
    const isOpen = (id) => p.ev(`document.getElementById('${id}').open`);
    const esc = async () => { await p.key('Escape'); await sleep(150); };
    await p.open(url); await p.ev("document.getElementById('cs-no').click()");
    if (night) await p.ev("document.querySelector('#mode [data-m=\"1\"]').click()");
    await p.ev(wait(300));
    await p.ev("document.getElementById('open-stickers').click()"); await sleep(250);
    const geo = () => p.ev(`(()=>{const d=document.getElementById('stickers'),r=x=>x.getBoundingClientRect(),dr=r(d),b=r(document.getElementById('stickers-close')),t=r(document.getElementById('st-title'));
      return {top:dr.top,bottom:dr.bottom,left:dr.left,closeTop:b.top-dr.top,titleGap:Math.abs(t.top-b.top),closeW:b.width,closeH:b.height,scrolls:d.scrollHeight>d.clientHeight,scrolled:d.scrollTop,
        barColor:getComputedStyle(d.querySelector('.dlg-top')).backgroundColor,color:getComputedStyle(d).backgroundColor}})()`);
    const a = await geo();
    ok(`${n}: the sticker book's Close is at the top, next to the title`, a.closeTop < 40 && a.titleGap < 20, JSON.stringify(a));
    ok(`${n}: Close is as big as the other buttons`, a.closeH >= (h < 500 ? 38 : 42) && a.closeW >= 44, `${a.closeW}x${a.closeH}`);
    ok(`${n}: the top bar matches the window`, a.barColor === a.color, a.barColor);
    if (a.scrolls) {
      await p.ev("document.getElementById('stickers').scrollTop=1e4"); await sleep(150); const s = await geo();
      ok(`${n}: scrolled to the end, Close is still at the top`, s.scrolled > 0 && s.closeTop < 40 && s.closeTop >= 0, JSON.stringify(s));
    }
    await p.shot(`windows-stickers-${w}x${h}`);

    await p.tap(a.left + 5, a.bottom - 5);
    ok(`${n}: a tap on the window's edge keeps it open`, await isOpen('stickers'));
    const st = await p.ev("(()=>{const r=document.querySelector('#st-book .st').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]})()");
    if (st[1] > a.top && st[1] < a.bottom) { await p.tap(...st); ok(`${n}: a tap on a sticker keeps it open`, await isOpen('stickers')); }
    await p.tap(Math.max(2, a.left / 2), a.bottom + (h - a.bottom) / 2 > a.bottom + 2 ? a.bottom + (h - a.bottom) / 2 : 2);
    ok(`${n}: a tap outside closes the sticker book`, !await isOpen('stickers'));
    await p.ev("document.getElementById('open-stickers').click()"); await sleep(150); await p.ev("document.getElementById('stickers-close').click()");
    ok(`${n}: Close closes it`, !await isOpen('stickers'));
    await p.ev("document.getElementById('open-stickers').click()"); await sleep(150); await esc();
    ok(`${n}: Escape closes it`, !await isOpen('stickers'));

    for (const [btn, d] of [['open-help', 'help'], ['open-credits', 'credits'], ['open-privacy', 'privacy'], ['open-bedtime', 'bedtime']]) {
      await p.ev(`document.getElementById('${btn}').click()`); await sleep(200);
      const r = await p.ev(`(()=>{const r=document.getElementById('${d}').getBoundingClientRect();return[r.left,r.top,r.right,r.bottom]})()`);
      await p.tap(r[0] + 4, r[3] - 4); const kept = await isOpen(d);
      await p.tap(r[0] > 8 ? r[0] / 2 : Math.min(w - 2, r[2] + (w - r[2]) / 2), r[1] > 8 ? r[1] / 2 : h - 2);
      ok(`${n}: ${d}: a tap inside keeps it open, a tap outside closes it`, kept && !await isOpen(d));
    }
    const moves = await p.ev('moves'); await p.key('ArrowLeft'); await p.key('ArrowDown'); await sleep(300);
    ok(`${n}: the board takes moves again after the windows close`, await p.ev('moves') > moves);
    ok(`${n}: no page errors`, !p.errs.length, p.errs.join());
    p.close();
  }
});
