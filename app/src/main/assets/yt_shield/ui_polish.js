(() => {
  // Let the page handle the click first. Never dispatch a second click.
  let pending = 0;
  document.addEventListener('click', event => {
    const ticket = ++pending;
    const button = event.target.closest?.('button,[role="button"]');
    if (!button || button.matches(':disabled,[aria-disabled="true"]')) return;
    const root = button.closest('#movie_player,ytm-player,#player-container-id,.player-container');
    const video = root?.querySelector('video');
    if (!video || video.ended || root.closest('.ad-showing,.ad-interrupting') ||
        root.querySelector('.ad-showing,.ad-interrupting')) return;
    const label = (button.getAttribute('aria-label') || button.title || '').trim();
    const paused = video.paused;
    const src = video.currentSrc;
    if (!button.matches('.ytp-play-button,.player-control-play-pause-icon') &&
        !/^(play|pause)( video| \(k\))?$/i.test(label)) return;
    if ((/^play\b/i.test(label) && !paused) || (/^pause\b/i.test(label) && paused)) return;
    setTimeout(() => {
      if (pending !== ticket || !video.isConnected || video.currentSrc !== src ||
          video.paused !== paused || video.ended || video.seeking ||
          video.closest('.ad-showing,.ad-interrupting')) return;
      if (paused) video.play().catch(()=>{});
      else video.pause();
    },250);
  },true);
  const pill = 'button,a,[role="button"]';
  function mark(el) {
    if (el) el.toggleAttribute('data-ts-open-app', /^open app$/i.test(el.textContent.trim()));
  }
  function scan(node) {
    if (node.nodeType !== 1) return;
    if (node.matches(pill)) mark(node);
    node.querySelectorAll(pill).forEach(mark);
  }
  scan(document.documentElement);
  new MutationObserver(records => {
    for (const r of records) {
      const parent = r.target.nodeType === 1 ? r.target : r.target.parentElement;
      mark(parent?.closest(pill));
      r.addedNodes.forEach(scan);
    }
  }).observe(document.documentElement,{childList:true,subtree:true,characterData:true});

  // Passive listeners leave taps, double taps, timelines and page scrolling to Gecko.
  let start;
  const options = {capture:true,passive:true};
  document.addEventListener('touchstart', e => {
    start = null;
    const player = e.target.closest('#movie_player');
    if (!player || e.touches.length !== 1 ||
        e.target.closest('button,a,input,[role="button"]:not(#movie_player),[role="slider"],.ytp-progress-bar-container,.ytp-settings-menu,.ytp-chrome-controls,ytm-bottom-sheet-renderer')) return;
    const t = e.touches[0];
    start = {player,x:t.clientX,y:t.clientY,full:!!document.fullscreenElement};
  },options);
  document.addEventListener('touchcancel',()=>{start=null;},options);
  document.addEventListener('touchend', e => {
    const s = start;
    start = null;
    if (!s || !s.player.isConnected || s.full !== !!document.fullscreenElement) return;
    const t = e.changedTouches[0];
    const dy = t.clientY - s.y;
    if (Math.abs(dy) <= 50 || Math.abs(dy) < 1.5*Math.abs(t.clientX-s.x)) return;
    if (s.full && dy > 0) document.exitFullscreen().catch(()=>{});
    if (!s.full && dy < 0) {
      const btn = s.player.querySelector('.ytp-fullscreen-button,button[aria-label*="fullscreen" i]') ||
        document.querySelector('ytm-player .fullscreen-icon,ytm-player button[aria-label*="fullscreen" i]');
      if (btn) btn.click();
      else s.player.requestFullscreen?.().catch(()=>{});
    }
  },options);
})();
