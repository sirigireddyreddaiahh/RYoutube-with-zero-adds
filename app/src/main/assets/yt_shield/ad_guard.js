// Fallback for a separately marked video ad that survives network filtering.
// Never seek to the end: YouTube can reuse the content video element.
(() => {
  const marker = '.ad-showing,.ad-interrupting';
  const skip = [
    'button.ytp-skip-ad-button','button.ytp-ad-skip-button',
    'button.ytp-skip-ad-button-modern','button.ytp-ad-skip-button-modern',
    'button[aria-label="Skip ad" i]','button[aria-label="Skip ads" i]',
    '.ytp-ad-skip-button-container button','ytm-skip-ad-button-renderer button'
  ].join(',');
  const visible = el => {
    if (!el || !el.getClientRects().length) return false;
    const style = getComputedStyle(el);
    return style.visibility === 'visible' && style.opacity !== '0';
  };
  let active, timer, queued=false;
  const clicked = new WeakMap();
  function restore() {
    if (!active) return;
    const {video,rate,muted,fast} = active;
    active = null;
    if (fast && video.playbackRate===8) video.playbackRate=rate;
    if (!muted && video.muted) video.muted=false;
    clearInterval(timer);
  }
  function check() {
    queued=false;
    const host=hosts.find(el=>el.isConnected && el.matches(marker));
    const video=host && [...host.querySelectorAll('video')].find(visible);
    if (active && (active.video!==video || active.host!==host)) restore();
    if (!video || !host.matches(marker)) return;
    if (!active) {
      active={video,host,rate:video.playbackRate,muted:video.muted,fast:false};
      timer=setInterval(check,250);
      video.muted=true;
    }
    const btn=[...host.querySelectorAll(skip)].find(b=>visible(b) &&
      !b.matches(':disabled,[aria-disabled="true"]') &&
      !b.closest('[inert],[aria-hidden="true"]') &&
      !/\d/.test(b.textContent));
    if (btn && Date.now()-(clicked.get(btn)||0)>1500) {
      clicked.set(btn,Date.now());
      btn.click();
      return;
    }
    // Use a bounded speed-up only for short, clearly marked ad clips.
    if (!active.fast && !video.paused && video.duration>0 && video.duration<=90 &&
        video.playbackRate===active.rate && video.playbackRate<8) {
      try { video.playbackRate=8; active.fast=true; } catch {}
    }
  }
  function schedule() {
    if (queued) return;
    queued=true;
    queueMicrotask(check);
  }
  // Track just the player and its outer wrapper. Feed mutations are unrelated.
  let hosts=[];
  const observer=new MutationObserver(schedule);
  function bind() {
    const player=document.getElementById('movie_player');
    const outer=player?.closest('ytm-player') || document.querySelector('ytm-player');
    observer.disconnect();
    hosts=[player,outer].filter(Boolean);
    for (const el of hosts) observer.observe(el,{attributes:true,attributeFilter:['class']});
    schedule();
  }
  for (const event of ['playing','loadedmetadata','emptied','DOMContentLoaded','yt-navigate-finish'])
    document.addEventListener(event,bind,true);
  window.addEventListener('pagehide',()=>{observer.disconnect();restore();});
  window.addEventListener('pageshow',bind);
  bind();
})();
