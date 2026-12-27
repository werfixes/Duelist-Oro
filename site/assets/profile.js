(() => {
  if (window.parent !== window && window.parent.OroProfile) {
    window.OroProfile = window.parent.OroProfile;
    return;
  }
  const key = 'duelist-oro.profile.v1';
  const defaults = {name:'Дуэлянт',level:1,act:1,phase:'before',quests:0,extra:0,
    base:{},tree:{},ascendancy:{},skills:{},equipment:{},defence:{},mechanics:{}};
  const clone = value => JSON.parse(JSON.stringify(value));
  let state, saved=true;
  function normalize(data) {
    const p=clone(defaults);
    for(const field of Object.keys(p)) {
      const value=data?.[field];
      if(typeof p[field]==='object' && value && typeof value==='object' && !Array.isArray(value)) p[field]=clone(value);
    }
    if(typeof data?.name==='string' && data.name.trim())p.name=data.name.trim().slice(0,40);
    if(['before','transition','after'].includes(data?.phase))p.phase=data.phase;
    for (const [field,min,max] of [['level',1,100],['act',1,7],['quests',0,12],['extra',0,3]]) {
      if(Number.isInteger(data?.[field]))p[field]=Math.max(min,Math.min(max,data[field]));
    }
    return p;
  }
  function read() {
    try {
      const text=localStorage.getItem(key);
      if(text)return normalize(JSON.parse(text));
      const done=Number(localStorage.getItem('passive-tree.route.1.0.1') ?? localStorage.getItem('oro.route.1.0.1'));
      if(Number.isInteger(done) && done>0 && done<=124){
        const i=[22,39,58,69,79,88,124].findIndex(end=>done<=end);
        return normalize({act:i+1,level:[19,32,47,54,60,65,100][i],quests:Math.min(12,2*i+2),tree:{done}});
      }
    } catch {saved=false}
    return normalize({});
  }
  state=read();
  const listeners=new Set();
  function notify(){
    for(const fn of [...listeners])try{fn(api.get())}catch(e){console.error(e)}
  }
  const api=window.OroProfile={
    get(){
      const p=clone(state);
      const totals={};
      for(const k of ['str','dex','int','life','fireRes','regen','armour','damagePct','speedPct']){
        const values=[p.base,p.tree.stats,p.ascendancy.stats,p.equipment.stats].map(s=>s?.[k]).filter(Number.isFinite);
        totals[k]=values.length ? values.reduce((a,b)=>a+b,0) : null;
      }
      return {...p,totals,points:p.level-1+2*p.quests+p.extra,saved};
    },
    update(patch){
      const next=normalize({...state,...patch});
      if(JSON.stringify(state)===JSON.stringify(next))return api.get();
      state=next;
      try{localStorage.setItem(key,JSON.stringify(state));saved=true}catch{saved=false}
      notify();
      return api.get();
    },
    subscribe(fn){listeners.add(fn);return ()=>listeners.delete(fn)}
  };
  addEventListener('storage',event=>{
    if(event.key===key || event.key===null){state=read();notify()}
  });
})();
