const cache = new Map();
browser.runtime.onMessage.addListener(async ({videoID},sender)=>{
  if (sender.id!==browser.runtime.id || !/^[a-zA-Z0-9_-]{11}$/.test(videoID||'')) return [];
  if (cache.has(videoID)) return cache.get(videoID);
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(videoID));
  const prefix=Array.from(new Uint8Array(digest,0,2),v=>v.toString(16).padStart(2,'0')).join('');
  const params=new URLSearchParams({categories:JSON.stringify(['sponsor','selfpromo'])});
  const res=await fetch('https://sponsor.ajay.app/api/skipSegments/'+prefix+'?'+params,
    {credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(8000)});
  if (!res.ok && res.status!==404) throw Error('Sponsor lookup unavailable');
  const data=res.ok?await res.json():[];
  const rows=data.find(item=>item.videoID===videoID)?.segments||[];
  const valid=rows.filter(row=>row.actionType==='skip' && ['sponsor','selfpromo'].includes(row.category)
    && Array.isArray(row.segment) && row.segment.length===2 && row.segment.every(Number.isFinite)
    && row.segment[0]>=0 && row.segment[1]>row.segment[0]);
  if(cache.size>=80) cache.delete(cache.keys().next().value);
  cache.set(videoID,valid);
  return valid;
});
