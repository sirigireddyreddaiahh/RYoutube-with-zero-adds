(() => {
  const cache = new Map();
  let id, ranges = [], player, timer;
  async function lookup(key) {
    if (!cache.has(key)) {
      const query = new URLSearchParams({videoID:key,categories:JSON.stringify(['sponsor','selfpromo','interaction'])});
      try {
        const res = await fetch('https://sponsor.ajay.app/api/skipSegments?' + query,
          {credentials:'omit',referrerPolicy:'no-referrer'});
        if (!res.ok && res.status !== 404) return;
        const data = res.ok ? await res.json() : [];
        if (cache.size >= 100) cache.delete(cache.keys().next().value);
        cache.set(key,data.map(row=>row.segment).filter(pair=>Array.isArray(pair) &&
          pair.every(Number.isFinite) && pair[0]>=0 && pair[1]>pair[0]));
      } catch { return; }
    }
    if (id === key) ranges = cache.get(key);
  }
  const active = '#movie_player.ad-showing,#movie_player.ad-interrupting';
  function skip() {
    if (!player?.isConnected || !player.matches(active)) return;
    const button = player.querySelector('.ytp-ad-skip-button,.ytp-skip-ad-button,.ytp-ad-skip-button-modern,.ytp-skip-ad-button-modern,button.ytp-ad-skip-button-slot,button[aria-label="Skip ad" i],button[aria-label="Skip ads" i]');
    if (button && !button.disabled && button.getAttribute("aria-disabled") !== "true" && button.getClientRects().length) button.click();
  }
  function update() {
    clearInterval(timer);
    if (player?.matches(active)) {
      timer = setInterval(skip,350);
      skip();
    }
  }
  const observer = new MutationObserver(update);
  const sponsor = document.createElement('button');
  sponsor.textContent = 'Skip sponsor';
  sponsor.style.cssText = 'position:fixed;right:12px;top:17%;z-index:200;background:#202020;color:white;border:1px solid #888;border-radius:16px;padding:8px 12px';
  function segment() {
    const v = player?.querySelector('video');
    if (!v || v.paused || player.matches(active) || document.querySelector('ytm-bottom-sheet-renderer')) return;
    const range = ranges.find(([a,b])=>v.currentTime>=a && v.currentTime<b && b<=v.duration);
    if (range) return {v,end:range[1]};
  }
  sponsor.onclick = e => {
    const current = segment();
    if (e.isTrusted && current) current.v.currentTime = current.end;
    sponsor.remove();
  };
  setInterval(()=>{
    const next = document.getElementById('movie_player');
    if (player !== next) {
      observer.disconnect();
      player = next;
      if (player) observer.observe(player,{attributes:true,attributeFilter:['class']});
      update();
    }
    const url = new URL(location.href);
    const key = url.searchParams.get('v') || url.pathname.match(/^\/shorts\/([^/]+)/)?.[1];
    if (key !== id) {
      id = key;
      ranges = [];
      if (/^[\w-]{11}$/.test(key || '')) lookup(key);
    }
    if (!segment() || document.fullscreenElement) sponsor.remove();
    else if (!sponsor.isConnected) document.body.append(sponsor);
  },350);
})();
