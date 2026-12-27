/* Sleepy 2048 - consent-aware local storage.
 * Nothing is saved until the player agrees in the consent layer (js/consent.js).
 * The only thing stored without asking is the consent choice itself, so we don't ask again.
 * No cookies, no tracking, no network: everything stays in this browser's localStorage.
 *
 * Keys (all prefixed with "sleepy2048."):
 *   consent   {save:boolean, v:number, at:ISO date}   - the player's choice
 *   settings  {theme, sound, music, nightmare, lang}
 *   best, best-nightmare  number                      - best score in Dream, in Nightmare
 *   stickers, stickers-nightmare  {animal id: number} - stickers earned in Dream, in Nightmare, one bit per level (bit 0 = level 1)
 *   game, game-nightmare  {v, grid[16], score, moves, topLv, won, nightmare, hist[]}   - the game in Dream, in Nightmare
 */
'use strict';
const Store=(()=>{
  const P='sleepy2048.',CK=P+'consent',VERSION=2;
  let consent=null;
  try{consent=JSON.parse(localStorage.getItem(CK))}catch(e){consent=null}
  // ask again if the policy text changes. The saved data stays: get() hides it until the player answers,
  // "Allow saving" brings it back (game.js merges it with this visit) and "No thanks" deletes it
  if(consent&&consent.v!==VERSION)consent=null;
  const allowed=()=>!!(consent&&consent.save);
  const api={
    version:VERSION,
    decided:()=>consent!==null,
    allowed,
    setConsent(save){
      consent={save:!!save,v:VERSION,at:new Date().toISOString()};
      try{localStorage.setItem(CK,JSON.stringify(consent))}catch(e){}
      if(!save)api.clear();
      dispatchEvent(new CustomEvent('consentchange',{detail:{save:!!save}}));
    },
    get(k,def){if(!allowed())return def;try{const v=localStorage.getItem(P+k);return v===null?def:JSON.parse(v)}catch(e){return def}},
    set(k,v){if(!allowed())return;try{localStorage.setItem(P+k,JSON.stringify(v))}catch(e){}},
    // Removes saved progress and settings (keeps the consent choice).
    clear(){try{Object.keys(localStorage).filter(k=>k.startsWith(P)&&k!==CK).forEach(k=>localStorage.removeItem(k))}catch(e){}}
  };
  return api;
})();
