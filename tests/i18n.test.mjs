// Languages: the game starts in the browser's language (Arabic here) or the saved one, every text is translated,
// the Language window switches languages, Arabic reads right to left while the board and the keys keep their real directions,
// the animals' words follow the language, and Arabic fits the screen like English.
import { browserTest, wait, until, NO_SW, NO_INSTALL_PROMPT } from './lib.mjs';

const J = JSON.stringify;
// a browser whose languages are Arabic first
const ARABIC = NO_SW + ";Object.defineProperty(Navigator.prototype,'languages',{get:()=>['ar-EG','ar','en']});Object.defineProperty(Navigator.prototype,'language',{get:()=>'ar-EG'})";
const said = (p) => p.ev(`(async()=>{await ${wait(250)};return document.getElementById('say').textContent})()`);
const after = (p) => p.ev(`(async()=>{for(let i=0;i<50&&!document.querySelector('#inner .t.new');i++)await new Promise(r=>setTimeout(r,20));await ${wait(150)};return {moves,m:flat()}})()`);
const put = (p, cells) => p.ev(`(()=>{stopSolve();load([${cells}]);over=false;moves=0;hist=[];document.getElementById('msg').classList.remove('show')})()`);

await browserTest(async ({ ok, url, tab }) => {
  // ---- an Arabic browser starts in Arabic
  {
    const p = await tab({ w: 390, h: 844, stub: ARABIC }); await p.open(url);
    let r = await p.ev("({lang:document.documentElement.lang,dir:document.documentElement.dir,neu:document.getElementById('new').textContent,title:document.getElementById('hw').textContent,banner:document.getElementById('cs-title').textContent})");
    ok('an Arabic browser starts in Arabic, right to left', r.lang === 'ar' && r.dir === 'rtl' && r.neu === 'لعبة جديدة' && r.title === 'أرقام', J(r));
    await until(() => p.ev("!document.getElementById('consent').hidden"), 'the consent banner');
    ok('the consent banner asks in Arabic', r.banner === 'هل تحفظ لعبتك على هذا الجهاز؟', r.banner);
    await p.ev("document.getElementById('cs-yes').click()");

    // every text of the page and the game has an Arabic version, and the page shows it
    r = await p.ev(`(()=>{const keys=[...Object.keys(PAGE),...Object.keys(LANGS.en.strings)],ar=LANGS.ar.strings;
      const els=[...document.querySelectorAll('[data-i18n]')].filter(e=>e.innerHTML.trim()===PAGE[e.dataset.i18n]).map(e=>e.dataset.i18n);
      return {missing:keys.filter(k=>!(k in ar)),english:els}})()`);
    ok('every text has an Arabic version', !r.missing.length, r.missing.join());
    ok('no English words are left on the page', !r.english.length, r.english.join());

    // the animals' words: the animal first, then the level's name, which follows the animal (masculine or feminine)
    r = await p.ev(`(()=>{setTheme('bunny');load([2,4,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0]);
      return {tiles:[...document.querySelectorAll('#inner .t')].map(e=>e.getAttribute('aria-label')),goal:document.querySelector('#sub .goal').textContent,
        win:T.bunny.win,king:T.bear.look(LV-1),bfKing:T.butterfly.look(LV-1),cow:T.cow.look(LV),num:T.numbers.look(LV),
        ladder:document.getElementById('evot').textContent,help:document.getElementById('help-top').textContent,pick:document.querySelector('#pick [data-t=bunny] em').textContent}})()`);
    ok('tiles name the animal first, then the level', J(r.tiles) === J(['أرنب ثلجي', 'أرنب وردي']), J(r));
    ok('the goal and the win heading are in Arabic', r.goal === 'أرنب ماسي' && r.win === 'أرنب ماسي!', J(r));
    ok('top levels follow the animal: masculine, feminine, and the butterfly\'s own King', r.king === 'دب ملك' && r.cow === 'بقرة ماسية' && r.bfKing === 'فراشة ذهبية' && r.num === String(2 ** 12), J(r));
    ok('the picker, the ladder and How to play are in Arabic', r.pick === 'أرانب' && r.ladder === 'سُلَّم الأرانب' && r.help === 'أكبرها أرنب ملك وأرنب ماسي. اصنع أرنب ماسي لتفوز، ثم تابع اللعب إن أحببت!', J(r));

    // messages: a new sticker, a hint, the sticker book, game over
    await p.ev(wait(2300));
    r = await p.ev(`(async()=>{load([4,4,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,2]);over=false;move(0);await ${wait(250)};return document.getElementById('tt').textContent})()`);
    ok('a new sticker is shown in Arabic', r === 'ملصق جديد: أرنب خوخي!', r);
    await put(p, '2,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0'); await p.ev("document.getElementById('hintb').click()");
    r = await said(p); ok('Hint is read out in Arabic', /^تلميح: اتجه/.test(r), r);
    r = await p.ev("(()=>{document.getElementById('open-stickers').click();const s={sum:document.getElementById('st-sum').textContent,row:document.querySelector('.st-row h3').textContent,got:document.querySelector('.st.got').getAttribute('aria-label')};document.getElementById('stickers-close').click();return s})()");
    ok('the sticker book is in Arabic', /^ملصقاتك: \d+ من \d+\./.test(r.sum) && r.row.startsWith('أرانب') && r.got === 'أرنب ثلجي', J(r));
    r = await p.ev(`(async()=>{load([2,4,2,4, 4,2,4,2, 2,4,2,4, 4,2,4,2]);topLv=2;end(false);await ${wait(50)};return {t:document.getElementById('mt').textContent,s:document.getElementById('ms').textContent}})()`);
    ok('game over is in Arabic', r.t === 'لا توجد حركات أخرى!' && r.s === 'محاولة رائعة! أكبر ما صنعته: أرنب وردي.', J(r));

    // the board keeps its real directions: the first tile is on the left, and the right arrow slides right
    await put(p, '2,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0');
    r = await p.ev("(()=>{const b=document.getElementById('board').getBoundingClientRect(),t=document.querySelector('#inner .t').getBoundingClientRect();return t.left<b.left+b.width/4})()");
    ok('the board is not mirrored: the first tile is on the left', r);
    await p.key('ArrowRight'); r = await after(p);
    ok('the right arrow slides the tiles right', r.moves === 1 && r.m[3] === 2, J(r));
    await p.ev("setMode(true)"); await put(p, '2,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0'); await p.key('ArrowLeft'); r = await after(p);
    ok('Nightmare still reverses the keys: left slides the tiles right', r.moves === 1 && r.m[3] === 2, J(r));
    r = await p.ev(`(async()=>{await document.fonts.ready;return {loaded:document.fonts.check('16px "Sleepy Arabic"','ا'),file:[...document.fonts].some(f=>f.family.replace(/"/g,'')==='Sleepy Arabic'&&f.status==='loaded')}})()`);
    ok('Arabic letters use the game\'s own font (Baloo Bhaijaan 2), the same on every device', r.loaded && r.file, J(r));
    ok('the board tells screen readers about Nightmare in Arabic', /في الكابوس/.test(await p.ev("document.getElementById('board').getAttribute('aria-label')")));
    await p.ev("setMode(false)");

    // the Language window: Escape closes it, choosing English switches and says so, focus goes back to the button
    // the button is focused first, as a tap or a click does, so closing the window can bring focus back to it
    const openLangs = "(()=>{const b=document.getElementById('open-langs');b.focus();b.click()})()";
    await p.ev(openLangs);
    r = await p.ev("[...document.querySelectorAll('#langs-list button')].map(b=>b.lang+':'+b.textContent+':'+b.getAttribute('aria-pressed'))");
    ok('the Language window lists each language in its own words, Arabic chosen', J(r) === J(['en:English:false', 'ar:العربية:true']), J(r));
    await p.key('Escape');
    ok('Escape closes the Language window', await p.ev("!document.getElementById('langs').open&&document.activeElement.id==='open-langs'"));
    await p.ev(openLangs); await p.ev("document.querySelector('#langs-list [lang=en]').click()");
    r = await p.ev(`({lang:document.documentElement.lang,dir:document.documentElement.dir,neu:document.getElementById('new').textContent,tile:document.querySelector('#inner .t').getAttribute('aria-label'),
      help:document.getElementById('help-top').textContent,open:document.getElementById('langs').open,focus:document.activeElement.id,label:document.getElementById('open-langs').getAttribute('aria-label')})`);
    ok('choosing English writes the whole game in English again', r.lang === 'en' && r.dir === 'ltr' && r.neu === 'New game' && r.tile === 'Snowy bunny' && r.help === 'The biggest ones are King bunny and Diamond bunny. Make the Diamond bunny to win, then keep going if you like!', J(r));
    ok('the window closes and focus goes back to the Language button', !r.open && r.focus === 'open-langs' && r.label === 'Language: English', J(r));
    r = await said(p); ok('the change is announced', r === 'The game is now in English.', r);

    // the choice is saved: English stays after a reload, even in an Arabic browser
    ok('the language is saved with the settings', await p.ev("Store.get('settings').lang") === 'en');
    await p.open(url);
    ok('after a reload the saved language wins over the browser\'s', await p.ev("document.documentElement.lang==='en'&&document.getElementById('new').textContent==='New game'"));
    ok('no page errors (Arabic)', !p.errs.length, p.errs.join());
    p.close();
  }

  // ---- an English browser starts in English; with saving off, a choice lasts only for this visit
  {
    const p = await tab({ w: 390, h: 844 }); await p.open(url); await p.ev('localStorage.clear()'); await p.open(url);
    ok('an English browser starts in English', await p.ev("document.documentElement.lang==='en'&&document.documentElement.dir==='ltr'"));
    await until(() => p.ev("!document.getElementById('consent').hidden"), 'the consent banner'); await p.ev("document.getElementById('cs-no').click()");
    await p.ev("setLanguage('ar')");
    ok('Arabic can be chosen with saving off', await p.ev("document.documentElement.lang==='ar'"));
    await p.open(url);
    ok('with saving off, the next visit starts in the browser\'s language again', await p.ev("document.documentElement.lang==='en'"));
    p.close();
  }

  // ---- Arabic fits the screen like English: no scrolling, the footer on one row on phones, and the board just as big.
  // Install app is kept away here (Chrome on Linux offers it at random times); the next part shows it on purpose
  for (const [w, h] of [[320, 568], [360, 640], [390, 844], [844, 390], [1280, 800]]) {
    const p = await tab({ w, h, stub: NO_INSTALL_PROMPT + NO_SW }); await p.open(url);
    const size = "(()=>{const f=[...document.querySelectorAll('footer button:not([hidden])')].map(b=>{const r=b.getBoundingClientRect();return Math.round((r.top+r.bottom)/8)});return {board:Math.round(document.getElementById('board').getBoundingClientRect().width),rows:new Set(f).size,scroll:document.documentElement.scrollHeight>innerHeight+1||document.documentElement.scrollWidth>innerWidth+1}})()";
    const en = await p.ev(size);
    await p.ev("setLanguage('ar')"); await p.ev(wait(300));
    const ar = await p.ev(size);
    ok(`${w}x${h}: Arabic fits one screen, with a board as big as in English`, !ar.scroll && ar.board >= en.board - 3, J({ en, ar }));
    if (w < 600) ok(`${w}x${h}: the links at the bottom stay on one row in both languages`, en.rows === 1 && ar.rows === 1, J({ en, ar }));
    await p.shot(`i18n-ar-${w}x${h}`);
    ok(`${w}x${h}: no page errors`, !p.errs.length, p.errs.join());
    p.close();
  }

  // ---- a wider font (the device's own, until the game's font has loaded) and Install app: the links' words shrink a little so they stay on one row
  for (const l of ['en', 'ar']) {
    const p = await tab({ w: 360, h: 640, stub: NO_INSTALL_PROMPT + NO_SW }); await p.open(url);
    const r = await p.ev(`(async()=>{setLanguage('${l}');document.body.style.fontFamily='"Sleepy Arabic",Verdana,"DejaVu Sans",sans-serif';document.getElementById('install').hidden=false;
      dispatchEvent(new Event('resize'));await ${wait(300)};const bs=[...document.querySelectorAll('footer button:not([hidden])')];
      return {rows:new Set(bs.map(b=>{const r=b.getBoundingClientRect();return Math.round((r.top+r.bottom)/8)})).size,n:bs.length,size:parseFloat(getComputedStyle(bs[0]).fontSize)}})()`);
    ok(`${l}: with a wide font and Install app, the five links stay on one row, at 9px or more`, r.rows === 1 && r.n === 5 && r.size >= 9, J(r));
    p.close();
  }
});
