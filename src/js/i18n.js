/* Sleepy 2048 - languages.
 * Every language is one file in src/lang/ that calls addLang({...}) (see docs/adding-a-language.md).
 * There is no list to keep: the build adds a <script> for every file in src/lang/ to dist/index.html, right after this one.
 * English is the source of every text:
 *  - the page's own words stay in index.html, on elements marked data-i18n="key" (their HTML),
 *    data-i18n-label="key" (their aria-label) and data-i18n-title="key" (their title);
 *  - the words the game writes (messages, the sticker book, hints...) are in lang/en.js.
 * tx(key,vars) gives a text in the chosen language, or in English when the language doesn't have it.
 * {name} in a text becomes vars.name. A text may also be a function of vars, for grammar a pattern can't do.
 * The game starts in the saved language, else the first of the browser's languages it has, else English.
 */
'use strict';
const LANGS={};
let lang='en';
// the English words of the page, read before anything is translated: key -> text
const PAGE={},I18N={i18n:null,i18nLabel:'aria-label',i18nTitle:'title'};
document.querySelectorAll('[data-i18n],[data-i18n-label],[data-i18n-title]').forEach(e=>{
  for(const d in I18N){const k=e.dataset[d];if(k)PAGE[k]=I18N[d]?e.getAttribute(I18N[d]):e.innerHTML.trim()}});
function tx(k,v={},code=lang){const s=LANGS[code]?.strings?.[k]??LANGS.en?.strings?.[k]??PAGE[k]??k;
  return typeof s==='function'?s(v):String(s).replace(/\{(\w+)\}/g,(m,n)=>n in v?v[n]:m)}
// joins words the way the language does: "a, b and c"
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(tx('list.sep'))+tx('list.and')+a[a.length-1];
// the languages for the Language window: English first, then by code
const langList=()=>Object.keys(LANGS).sort((a,b)=>a==='en'?-1:b==='en'?1:a<b?-1:1);
// writes the page's words in the chosen language. lang and dir on <html> tell screen readers the language and turn on right-to-left
function applyLang(){const h=document.documentElement;h.lang=lang;h.dir=LANGS[lang]?.dir||'ltr';
  for(const d in I18N)document.querySelectorAll(`[data-${d.replace(/[A-Z]/g,c=>'-'+c.toLowerCase())}]`).forEach(e=>{
    const t=tx(e.dataset[d]);I18N[d]?e.setAttribute(I18N[d],t):e.innerHTML=t})}
function setLang(c){lang=LANGS[c]?c:'en';applyLang()}
// the languages to start in, best first: the saved one, then the browser's ("ar-EG" also matches "ar")
const WANT=[(()=>{try{return Store.get('settings',{}).lang}catch(e){return null}})(),...(navigator.languages||[navigator.language])]
  .filter(c=>typeof c==='string'&&c).map(c=>c.toLowerCase());
const rank=c=>{const i=WANT.findIndex(w=>w===c||w.split('-')[0]===c);return i<0?Infinity:i};
let ranked=Infinity;
// each language file calls this. When a better match for the player arrives, the page switches to it right away
// a name inside a sentence ("can you reach the moon bunny?"): lowercase, except in languages whose nouns keep their capitals (caps: German)
const low=s=>LANGS[lang]?.caps?s:s.toLowerCase();
function addLang(l){LANGS[l.code]=l;const r=rank(l.code);if(r<ranked){ranked=r;setLang(l.code)}}
