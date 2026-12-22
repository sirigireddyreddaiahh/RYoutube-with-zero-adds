browser.webRequest.onBeforeRequest.addListener(({url}) => {
  const {hostname,pathname} = new URL(url);
  if (/(^|\.)googlevideo\.com$/.test(hostname)) return {};
  return {cancel: /(^|\.)(doubleclick\.net|googlesyndication\.com|googleadservices\.com)$/.test(hostname)
      || /^\/(pagead|ptracking|api\/stats\/atr|api\/stats\/ads|youtubei\/v1\/player\/ad_break|youtubei\/v1\/get_midroll_info|youtubei\/v1\/ad_break)(\/|$)/.test(pathname)};
}, {urls:browser.runtime.getManifest().permissions.filter(p=>p.startsWith('*://'))}, ['blocking']);
