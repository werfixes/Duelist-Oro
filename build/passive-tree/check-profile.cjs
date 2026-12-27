'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const folder = path.resolve(__dirname,'../../site/modules/passive-tree');
const read = file => fs.readFileSync(path.join(folder,file),'utf8');
const {route,treeContribution} = vm.runInNewContext(
  read('data.js')+'\n'+read('contribution.js')+'\n({route:treeData.route,treeContribution})'
);
function stats(n,choices){
  return structuredClone(treeContribution(route.slice(0,n),choices).stats);
}
assert.deepEqual(stats(0),{});
assert.deepEqual(stats(5),{damagePct:51,str:5,dex:5});
assert.deepEqual(stats(22),{damagePct:51,str:15,dex:15});
assert.equal(stats(31).speedPct,15);
const at69={damagePct:83,str:15,dex:15,speedPct:18,fireRes:8};
for(const n of [69,75,88,91])assert.deepEqual(stats(n),at69);
assert.deepEqual(stats(124),{damagePct:103,str:30,dex:15,speedPct:24,fireRes:8});
const choices={[route[9].key]:'str',[route[10].key]:'int',[route[11].key]:'dex'};
assert.equal(stats(9,choices).str,5);
assert.deepEqual(stats(12,choices),{damagePct:51,str:10,dex:10,int:5});
assert.equal(treeContribution(route.slice(0,69)).flexible.length,15);
for(const [base,order] of [[69,[96,97,95]],[72,[80,81,82]]]){
  const chain=Array.from({length:base},(_,i)=>i+1);
  for(const i of order){
    assert.ok(chain.includes(route[i-1].parent));
    assert.ok(!chain.includes(i));
    chain.push(i);
  }
  for(let i=base+1;i<=123;i++)if(!chain.includes(i)){
    assert.ok(chain.includes(route[i-1].parent));
    chain.push(i);
  }
  assert.equal(chain.length,123);
}
console.log('OK · внески, вибір характеристик та два порядки по 123 вузли');
