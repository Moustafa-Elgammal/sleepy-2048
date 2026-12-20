/* Sleepy 2048 - consent layer and "Privacy & storage" dialog.
 * Shows a banner on the first visit. The game works the same either way;
 * the choice only decides whether progress and settings are remembered on this device.
 */
'use strict';
(()=>{
  const banner=$('consent'),dlg=$('privacy'),tog=$('pv-save');
  const show=()=>{banner.hidden=false;requestAnimationFrame(()=>banner.classList.add('show'))};
  const hide=()=>{banner.classList.remove('show');setTimeout(()=>{banner.hidden=true},250)};
  $('cs-yes').onclick=()=>{Store.setConsent(true);hide()};
  $('cs-no').onclick=()=>{Store.setConsent(false);hide()};
  $('cs-more').onclick=()=>openPrivacy();
  function openPrivacy(){tog.checked=Store.allowed();$('pv-status').textContent='';if(dlg.showModal)dlg.showModal();else dlg.setAttribute('open','')}
  $('open-privacy').onclick=openPrivacy;
  $('pv-close').onclick=()=>dlg.close?dlg.close():dlg.removeAttribute('open');
  tog.onchange=()=>{Store.setConsent(tog.checked);hide();$('pv-status').textContent=tog.checked?'Saving is on.':'Saving is off. Saved data was removed.'};
  $('pv-delete').onclick=()=>{Store.clear();$('pv-status').textContent='Saved progress and settings were deleted from this device.';dispatchEvent(new CustomEvent('datacleared'))};
  if(!Store.decided())setTimeout(show,600);
})();
