(() => {
  // Keep playback available in PiP and when the display is off.
  let playing;
  document.addEventListener('playing',e=>{if(e.target instanceof HTMLVideoElement)playing=e.target;},true);
  const active = () => playing?.isConnected && !playing.paused && !playing.ended;
  for (const name of ['visibilitychange','webkitvisibilitychange']) {
    window.addEventListener(name, e=>{ if (active()) e.stopImmediatePropagation(); }, true);
  }
  for (const key of ['hidden','visibilityState']) {
    const read = Object.getOwnPropertyDescriptor(Document.prototype,key)?.get;
    if (!read) continue;
    Object.defineProperty(document,key,{configurable:true,get(){
      return active() ? (key==='hidden'?false:'visible') : read.call(document);
    }});
  }
})();

