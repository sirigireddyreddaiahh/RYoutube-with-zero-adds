(() => {
  const controls = 'button,a,[role="button"]';
  const label = s => (s || '').replace(/\s+/g,' ').trim();
  const promo = /^(?:open (?:the )?(?:youtube )?app|open in (?:the )?(?:youtube )?app)$/i;
  function update(el) {
    if (!el) return;
    const text = label(el.textContent);
    const name = label(el.getAttribute('aria-label'));
    el.toggleAttribute('data-ts-open-app', promo.test(text || name));
    // Keep Google's original URL and continuation parameters in this session.
    if (el.tagName === 'A' && el.protocol === 'https:' &&
        (el.hostname === 'accounts.google.com' ||
        (/(^|\.)youtube\.com$/.test(el.hostname) && /^\/signin(?:\/|$)/.test(el.pathname))) &&
        el.target && el.target !== '_self') el.target = '_self';
  }
  // Inspect visible prompt areas after navigation or a user interaction.
  const areas='ytm-mobile-topbar-renderer,ytm-bottom-sheet-renderer,ytm-dialog-renderer,ytm-confirm-dialog-renderer,[role="dialog"],dialog,ytm-popup-container';
  function inspect() {
    for (const area of document.querySelectorAll(areas)) area.querySelectorAll(controls).forEach(update);
  }
  let soon,later;
  function queue(){
    clearTimeout(soon);clearTimeout(later);
    soon=setTimeout(inspect,16);
    later=setTimeout(inspect,1000);
  }
  document.addEventListener('DOMContentLoaded',queue,{once:true});
  document.addEventListener('yt-navigate-finish',queue);
  document.addEventListener('click',e=>{
    const el=e.target.closest?.('a,button,[role="button"]');
    if (el) {update(el);queue();}
  },true);
  window.addEventListener('pageshow',queue);
})();
(() => {
  // Use the site's own login links, including dynamically rendered dialogs.
  document.addEventListener('click',e=>{
    const el=e.target.closest?.('a,button,[role="button"]');
    if (!el || !e.isTrusted) return;
    const name=(el.getAttribute('aria-label')||el.textContent||'').trim();
    if (/^sign in$/i.test(name) && !el.closest('a[href]')) {
      const original=location.href;
      const dialog=el.closest('[role=dialog],ytm-dialog-renderer,ytm-confirm-dialog-renderer');
      if (!dialog) return;
      setTimeout(()=>{
        if (location.href!==original || !el.isConnected || !dialog.getClientRects().length) return;
        const login=new URL('/signin',location.origin);
        login.searchParams.set('next',location.pathname+location.search);
        location.assign(login.href);
      },1600);
    }
    if (!/^share$/i.test(name) || location.pathname!=='/watch') return;
    const id=new URL(location.href).searchParams.get('v');
    if (!/^[\w-]{11}$/.test(id||'')) return;
    e.preventDefault();e.stopImmediatePropagation();
    const sheet=document.createElement('dialog');
    sheet.style.cssText='margin:auto;padding:20px;background:#222;color:white;border:0;border-radius:18px;width:min(80vw,360px)';
    const link=document.createElement('input');
    link.readOnly=true;
    link.value='https://youtu.be/'+id;
    link.style.cssText='width:100%;font-size:16px;color:white;background:#111;padding:8px;box-sizing:border-box';
    const copy=document.createElement('button'), close=document.createElement('button');
    for (const b of [copy,close]) b.style.cssText='color:#83caff;padding:14px;font-size:16px';
    copy.textContent='Copy link';close.textContent='Close';
    copy.onclick=async()=>{
      try {await navigator.clipboard.writeText(link.value);copy.textContent='Copied';}
      catch {link.select();copy.textContent='Select and copy';}
    };
    close.onclick=()=>sheet.close();
    sheet.onclose=()=>sheet.remove();
    sheet.append(link,copy,close);document.body.append(sheet);sheet.showModal();
  },true);
})();

