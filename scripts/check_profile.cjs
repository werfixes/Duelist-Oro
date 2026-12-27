// Standalone profile tests. No user data or browser required.
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const src = fs.readFileSync(path.join(__dirname,'../site/assets/profile.js'),'utf8');
const data = new Map([['passive-tree.route.1.0.1','39'], ['oro.route.1.0.1','8']]);
function open(parent, disabled=false) {
  const events = {};
  const win = {};
  win.parent = parent || win;
  vm.runInNewContext(src, {
    window:win,
    localStorage:{
      getItem:k=>data.get(k),
      setItem:(k,v)=>{if(disabled)throw Error('Quota');data.set(k,v)}
    },
    addEventListener:(k,f)=>events[k]=f
  });
  return {win,api:win.OroProfile,events};
}
const {win,api,events} = open();
assert.equal(api.get().tree.done,39);
assert.equal(api.get().points,39);
assert.equal(api.get().totals.str,null);
const child = open(win).api;
assert.equal(child,api);
let calls=0;
const off=api.subscribe(()=>calls++);
child.update({level:54,quests:8,phase:'transition',base:{str:30,dex:28,fireRes:-10}});
api.update({equipment:{stats:{str:15,fireRes:40}},ascendancy:{stats:{str:7}},tree:{done:69,stats:{str:10,dex:16}}});
const p=api.get();
assert.equal(p.points,69);
assert.equal(p.totals.str,62);
assert.equal(p.totals.dex,44);
assert.equal(p.totals.fireRes,30);
assert.equal(p.totals.life,null);
p.equipment.stats.str=100;
assert.equal(api.get().totals.str,62);
off();
api.update({level:999,quests:50,extra:3});
assert.equal(calls,2);
assert.equal(api.get().points,126);
const other=open().api;
assert.equal(other.get().tree.done,69);
other.update({level:81});
events.storage({key:'duelist-oro.profile.v1'});
assert.equal(api.get().level,81);
const blocked=open(null,true).api;
assert.equal(blocked.update({level:51}).saved,false);
assert.equal(blocked.get().level,51);
console.log('Profile OK: migration, partial totals, limits, isolated snapshots, frames, tabs and storage failure');
