for (const name of ['visibilitychange','webkitvisibilitychange'])
  window.addEventListener(name,e=>e.stopImmediatePropagation(),true);
Object.defineProperties(document,{
  hidden:{configurable:true,get:()=>false},
  visibilityState:{configurable:true,get:()=>'visible'}
});
