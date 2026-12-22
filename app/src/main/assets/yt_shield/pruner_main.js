(() => {
  // Keep global JSON.parse and fetch intact. Only inspect player responses.
  const fields = new Set(['adPlacements','playerAds','adSlots','adBreakHeartbeatParams',
    'adBreakParams','adPlacementRenderer','adSlotRenderer','adBreakServiceRenderer']);
  function clean(value) {
    if (!value || typeof value !== 'object') return value;
    let copy;
    for (const key of Object.keys(value)) {
      const remove = fields.has(key);
      const next = remove ? undefined : clean(value[key]);
      if (!remove && Object.is(next, value[key])) continue;
      copy ??= Array.isArray(value) ? value.slice() : {...value};
      if (remove) delete copy[key];
      else copy[key] = next;
    }
    return copy || value;
  }
  function safely(value) {
    try { return clean(value); } catch { return value; }
  }
  try {
    for (const method of ['json','text']) {
    const read = Response.prototype[method];
    Response.prototype[method] = function(...args) {
      const original = read.apply(this, args);
      try {
        const url = new URL(this.url);
        if (/(^|\.)youtube\.com$/.test(url.hostname) &&
            /^\/youtubei\/v1\/(player|next)\/?$/.test(url.pathname))
          return original.then(value => {
            if (method === 'json') return safely(value);
            try {
              const prefix = value.match(/^\)\]\}'\s*/)?.[0] || '';
              const parsed = JSON.parse(value.slice(prefix.length));
              const filtered = safely(parsed);
              return parsed === filtered ? value : prefix + JSON.stringify(filtered);
            } catch { return value; }
          });
      } catch {}
      return original;
    };
    }
  } catch {}
  try {
    const key = 'ytInitialPlayerResponse';
    const desc = Object.getOwnPropertyDescriptor(window,key);
    if (desc && (!desc.configurable || !desc.writable)) return;
    let player = safely(window[key]);
    Object.defineProperty(window,key,{
      configurable:true, enumerable:true, get:()=>player, set:v=>{player=safely(v);}
    });
  } catch {}
})();
