(() => {
  const dark = () => {
    const root = document.documentElement;
    if (!root) return;
    if (!root.hasAttribute('dark')) root.setAttribute('dark','');
    if (root.hasAttribute('light')) root.removeAttribute('light');
  };
  function init() {
    dark();
    new MutationObserver(dark).observe(document.documentElement,{attributes:true,attributeFilter:['dark','light']});
  }
  if (document.documentElement) init();
  else document.addEventListener('DOMContentLoaded',init,{once:true});
  const video = () => [...document.querySelectorAll('video')].find(v=>v.clientWidth>100&&v.getBoundingClientRect().bottom>0);
  let start, tap;
  const opts = {passive:true,capture:true};
  document.addEventListener('touchstart',e=>{
    start = null;
    if (e.touches.length!==1 || location.pathname!=='/watch') return;
    const v=video(), t=e.touches[0];
    if (!v || e.touches.length!==1 || !location.pathname.startsWith('/watch') ||
        e.target.closest('button,a,input,[role=slider],.ytp-chrome-controls,.ytp-settings-menu,[role=dialog],ytm-bottom-sheet-renderer')) return;
    const r=v.getBoundingClientRect();
    if (t.clientX<r.left || t.clientX>r.right || t.clientY<r.top+20 || t.clientY>r.bottom-30) return;
    start={v,x:t.clientX,y:t.clientY,time:performance.now(),full:!!document.fullscreenElement,
      side:(t.clientX-r.left)/r.width,pos:v.currentTime};
  },opts);
  document.addEventListener('touchcancel',()=>{start=tap=null;},opts);
  document.addEventListener('touchend',e=>{
    const s=start; start=null;
    if (!s || !s.v.isConnected || e.touches.length || s.full!==!!document.fullscreenElement) return;
    const t=e.changedTouches[0], dx=t.clientX-s.x, dy=t.clientY-s.y;
    if (Math.abs(dy)>50 && Math.abs(dy)>Math.abs(dx)*1.5) {
      tap=null;
      if (s.full && dy>0) document.exitFullscreen().catch(()=>{});
      if (!s.full && dy<0) {
        const btn=document.querySelector('.ytp-fullscreen-button,button[aria-label*="fullscreen" i],button[aria-label*="full screen" i],.fullscreen-icon');
        if (btn) btn.click();
        else (s.v.closest('#movie_player,ytm-player')||s.v).requestFullscreen().catch(()=>{});
      }
      return;
    }
    if (Math.hypot(dx,dy)>15 || performance.now()-s.time>260 || (s.side>.35 && s.side<.65)) return;
    if (tap && tap.v===s.v && s.time-tap.time<350 && Math.abs(tap.x-s.x)<48 && Math.abs(tap.y-s.y)<48) {
      const before=tap.pos; tap=null;
      setTimeout(()=>{
        if (s.v.isConnected && !s.v.seeking && Number.isFinite(s.v.duration) &&
            Math.abs(s.v.currentTime-before)<2 && !s.v.closest('.ad-showing,.ad-interrupting'))
          s.v.currentTime=Math.min(s.v.duration,Math.max(0,before+(s.side<.5?-10:10)));
      },400);
    } else tap=s;
  },opts);
})();

