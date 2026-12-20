/* Sleepy 2048 - consent layer and "Privacy & storage" dialog.
 * Shows a banner on the first visit. The game works the same either way;
 * the choice only decides whether progress and settings are remembered on this device.
 */
'use strict';
(()=>{
  const banner=$('consent'),dlg=$('privacy'),tog=$('pv-save');
  const show=()=>{banner.hidden=false;requestAnimationFrame(()=>banner.classList.add('show'));say($('cs-title').textContent)};
  // a keyboard player who answered goes on to the chosen character, the first stop in the game
  const hide=()=>{banner.classList.remove('show');if(banner.contains(document.activeElement))document.querySelector('#pick .on')?.focus();setTimeout(()=>{banner.hidden=true},250)};
  $('cs-yes').onclick=()=>{Store.setConsent(true);hide()};
  $('cs-no').onclick=()=>{Store.setConsent(false);hide()};
  $('cs-more').onclick=()=>openPrivacy();
  function openPrivacy(){tog.checked=Store.allowed();$('pv-status').textContent='';if(dlg.showModal)dlg.showModal();else dlg.setAttribute('open','')}
  $('open-privacy').onclick=openPrivacy;
  // closing goes back to the button that opened it; if that was More info and the banner is gone, to Privacy & storage
  // (watched with focusout, because Chrome doesn't always send 'close' after Escape)
  dlg.addEventListener('focusout',()=>setTimeout(()=>{if(!dlg.open&&document.activeElement===document.body)$('open-privacy').focus()}));
  $('pv-close').onclick=()=>dlg.close?dlg.close():dlg.removeAttribute('open');
  tog.onchange=()=>{Store.setConsent(tog.checked);hide();$('pv-status').textContent=tog.checked?'Saving is on.':'Saving is off. Saved data was removed.'};
  $('pv-delete').onclick=()=>{Store.clear();$('pv-status').textContent='Saved progress and settings were deleted from this device.';dispatchEvent(new CustomEvent('datacleared'))};
  if(!Store.decided())setTimeout(show,600);
})();
