(() => {
  let id,lastURL,segments=[],retry=0;
  const seen=new Set();
  function current(){
    const url=new URL(location.href);
    return url.pathname==='/watch'?url.searchParams.get('v'):url.pathname.match(/^\/shorts\/([\w-]{11})/)?.[1];
  }
  function refresh(){
    const key=current();
    if (key===id) return;
    id=key; segments=[]; seen.clear();clearTimeout(retry);
    if(!/^[\w-]{11}$/.test(key||'')) return;
    function load(again){
      browser.runtime.sendMessage({videoID:key}).then(rows=>{
        if(id===key && Array.isArray(rows)) segments=rows;
      }).catch(()=>{if(again && id===key)retry=setTimeout(()=>load(false),5000);});
    }
    load(true);
  }
  for(const event of ['playing','loadedmetadata','yt-navigate-finish','DOMContentLoaded'])
    document.addEventListener(event,refresh,true);
  window.addEventListener('popstate',refresh);
  window.addEventListener('pageshow',refresh);
  refresh();
  document.addEventListener('timeupdate',e=>{
    const v=e.target;
    if (location.href!==lastURL) {lastURL=location.href;refresh();}
    if(!segments.length || !(v instanceof HTMLVideoElement) || v.seeking || v.paused ||
      !Number.isFinite(v.duration) || id!==current() || v.closest('.ad-showing,.ad-interrupting')) return;
    const rect=v.getBoundingClientRect();
    if(!rect.width || rect.bottom<=0 || rect.top>=innerHeight) return;
    for(const {segment:[a,b],videoDuration} of segments){
      if(videoDuration && Math.abs(videoDuration-v.duration)>2)continue;
      if(v.currentTime<a || v.currentTime>=b || b>v.duration+0.5 || seen.has(a))continue;
      seen.add(a);
      v.currentTime=Math.min(b,v.duration);
      break;
    }
  },true);
})();


