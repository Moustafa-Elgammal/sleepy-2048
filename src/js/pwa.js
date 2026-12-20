/* Sleepy 2048 - Progressive Web App helpers.
 * - Registers the service worker (sw.js) so the game works offline and can be installed.
 * - Shows an "Install app" button when the browser offers installation (Android/Chrome/Edge),
 *   and simple "Add to Home Screen" steps on iPhone/iPad, where no install prompt exists.
 * - When a new version is deployed, offers a "Refresh" button instead of reloading by surprise.
 */
'use strict';
(()=>{
  const btn=$('install'),dlg=$('install-dlg');
  const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  let deferred=null;

  if(!standalone&&ios)btn.hidden=false;
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;if(!standalone)btn.hidden=false});
  addEventListener('appinstalled',()=>{btn.hidden=true;deferred=null});
  btn.onclick=async()=>{
    if(deferred){deferred.prompt();await deferred.userChoice.catch(()=>{});deferred=null;btn.hidden=true;return}
    if(dlg.showModal)dlg.showModal();else dlg.setAttribute('open','');
  };
  $('install-close').onclick=()=>dlg.close?dlg.close():dlg.removeAttribute('open');

  if(!('serviceWorker' in navigator))return;
  const local=['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  if(location.protocol!=='https:'&&!local)return;
  addEventListener('load',()=>{
    navigator.serviceWorker.register('./sw.js').then(reg=>{
      const offer=w=>{const t=$('update');t.hidden=false;$('update-go').onclick=()=>w.postMessage('SKIP_WAITING')};
      if(reg.waiting&&navigator.serviceWorker.controller)offer(reg.waiting);
      reg.addEventListener('updatefound',()=>{const w=reg.installing;w&&w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)offer(w)})});
    }).catch(()=>{});
    let reloaded=false;
    navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!reloaded){reloaded=true;location.reload()}});
  });
})();
