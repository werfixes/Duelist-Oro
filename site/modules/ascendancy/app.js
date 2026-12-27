'use strict';
const $ = id => document.getElementById(id);
const api = window.OroProfile;
const routes = {
  62386: [[45394,30726,27144,34566],[45394,30726,1276,57008],[34463,50042],[42459,635]],
  39383: [[3731,36189,30474,52121],[60949,7040,62406,52121],[55891,39210,60122,14460],[19198,60095],[15395,52006]]
};
const plans = {
  62386:[[45394],[30726,52303],[27144],[34566,49874],[1276],[57008,14514],[34463],[50042,49122]],
  39383:[[3731],[36189,44073],[30474],[52121,996],[55891],[39210],[60122],[14460]]
};
const comparison = {
  62386:{
    before:'До меча • Важке оглушення запускає диски. Без нього перші два кроки дають переважно броню й ухилення.',
    transition:'Перехід • На 4 очках обирайте між +200 життя та зниженням вимог зброї з викраденням від вогню за наявності джерела.',
    after:'Після • Для груп перевірте поширення підпалу за 0,5 с у межах 1,5 м. На босі перевірте викрадення. Кинутою зброєю атакувати не можна до повернення.'
  },
  39383:{
    before:'До меча • Потрібне встановлене знамено. У полі ваал перевірте повернення життя, після виходу ефект триває ще 1 с.',
    transition:'Перехід • На 4 очках можна обрати на 15% менше отриманої шкоди поблизу одного рідкісного або унікального ворога. Дію на самопошкодження не доведено.',
    after:'Після • Оберіть на 15% більше шкоди в оточенні або біля одного рідкісного чи унікального ворога. На рухомому босі виміряйте час у полі.'
  }
};
const acts = ['Акт I','Акт II','Акт III','Акт IV','Акт V','Акт VI','Ендгейм'];
const advice = ['Плануйте без нагород. Перевірте базову зброю й життя.',
  'Після першої нагороди порівняйте два кроки на звичайних групах.',
  'Перевірте другу пару й час дії на рідкісній цілі.',
  'Порівняйте вимоги меча й доступне відновлення перед зміною зброї.',
  'Виміряйте паузи без цілі та запас життя після серії.',
  'Повторіть бій з босом без убивств інших ворогів.',
  'Зіставте повні маршрути на однаковій мапі та окремо на босі.'];
acts.forEach((a,i) => $('act').add(new Option(a,i+1)));
for(let i=0;i<=8;i+=2) $('budget').add(new Option(i,i));
let root, pick, path, variant, last, context;
const has = id => path.some(s=>s.id===id);
const choice = id => path.find(s=>s.id===id)?.variant;
const cost = () => Number($('budget').value);
function inspect(id) {
  pick=id;
  variant=choice(id)||'';
  draw();
}
function allowed(id) {
  const n=nodes[id];
  return !has(id) && !n.option && n.link.some(k=>Number(k)===root||has(Number(k))) &&
    (!n.requires || choice(635)===n.requires);
}
function sync(p) {
  context=p.act+p.phase;
  $('act').value=p.act;
  $('phase').value=p.phase;
  const a=p.ascendancy;
  root=Object.hasOwn(routes,a.root)?Number(a.root):62386;
  $('budget').value=[0,2,4,6,8].includes(a.budget)?a.budget:2;
  path=[];
  for(const s of Array.isArray(a.nodes)?a.nodes:[]) {
    const id=Number(s?.id);
    if(!nodes[id]||!allowed(id)||path.length>=cost()||[62386,39383].includes(id)) break;
    if(nodes[id].variants&&!Object.hasOwn(nodes[id].variants,s.variant)) break;
    path.push({id,variant:String(s.variant||'')});
  }
  last=JSON.stringify(a);
  inspect(path.at(-1)?.id||routes[root][0][0]);
}
function stats() {
  const result={};
  if(has(27144)) result.damagePct=15;
  if(has(42459)) result.speedPct=4;
  if(choice(34566)==='49874') result.life=200;
  return result;
}
function predecessors(lanes,id) {
  const previous = new Set();
  for(const lane of lanes) {
    const index=lane.indexOf(id);
    if(index>0) previous.add(nodes[lane[index-1]].name);
  }
  return [...previous];
}
function draw() {
  const p=api.get(), n=nodes[pick], phase=$('phase').value;
  $('guide').textContent=advice[$('act').selectedIndex]+' Перегляд не змінює акт, фазу чи нагороди.';
  $('check').textContent='Профіль • рівень '+p.level+'/54 · сила '+(p.totals.str??'—')+'/62 · спритність '+(p.totals.dex??'—')+'/44. Базові вимоги Жертва Оро (Oro’s Sacrifice) без знижок. Захист перевірте окремо.';
  $('cards').replaceChildren();
  for(const key of [62386,39383]) {
    const b=document.createElement('button'), title=document.createElement('b');
    title.textContent=nodes[key].name;
    b.append(title,comparison[key][phase]);
    b.setAttribute('aria-pressed',key===root);
    b.onclick=()=>{if(root!==key){root=key;path=[];inspect(routes[key][0][0])}};
    $('cards').append(b);
  }
  $('tree').replaceChildren();
  const lanes=routes[root].slice();
  if(root===62386 && choice(635)) {
    for(const [id,x] of Object.entries(nodes))
      if(x.requires===choice(635)) lanes.push([42459,635,Number(id)]);
  }
  for(const ids of lanes) {
    const row=document.createElement('div');
    row.className='lane';
    for(const id of ids) {
      const btn=document.createElement('button');
      btn.textContent=(has(id)?(path.findIndex(s=>s.id===id)+1)+' ✓ ':allowed(id)?'＋ ':'◇ ')+nodes[id].name;
      btn.className=(has(id)?'taken':allowed(id)?'':'lock')+(id===pick?' current':'');
      btn.onclick=()=>{inspect(id);if(innerWidth<=940)$('count').scrollIntoView({block:'start'})};
      row.append(btn);
    }
    $('tree').append(row);
  }
  $('count').textContent='ЧЕРНЕТКА　 '+path.length+' / '+cost()+'　 •　 '+nodes[root].name;
  $('name').textContent=n.name;
  $('text').textContent=n.text;
  $('variant').hidden=!n.variants;
  $('variant').replaceChildren(new Option('Виберіть варіант',''));
  for(const [id,value] of Object.entries(n.variants||{}))
    $('variant').add(new Option(value.replace('Grants Skill: ','').split(' · ')[0].slice(0,62),id));
  $('variant').value=variant;
  $('variant').disabled=has(pick);
  $('effect').textContent=(pick===50042?'Для активного комплекту. ':'')+(pick===635?'Кинуту зброю спершу поверніть. ':'')+(n.variants?.[variant]||'');
  $('need').textContent=has(pick)?'У плані. Щоб змінити, поверніться на крок до вибору.':
    !allowed(pick)?'Потрібен сусідній вузол • '+predecessors(lanes,pick).join(' або '):
    path.length>=cost()?'Бюджет вичерпано.':n.variants&&!variant?'Виберіть один ефект.':'Доступно за 1 очко.';
  $('add').disabled=!allowed(pick)||path.length>=cost()||Boolean(n.variants&&!variant);
  $('undo').disabled=!path.length;
  $('list').replaceChildren();
  for(const s of path) {
    const li=document.createElement('li');
    li.textContent=nodes[s.id].name+(s.variant?' · '+nodes[s.id].variants[s.variant].split(' · ')[0]:'');
    $('list').append(li);
  }
  const labels={life:'життя',damagePct:'% шкоди атак',speedPct:'% швидкості атак'};
  $('sum').textContent='До сум • '+(Object.entries(stats()).map(([k,v])=>'+'+v+' '+labels[k]).join(' · ')||'немає прямих внесків')+(has(34463)?'. +1 очко дерева врахуйте вручну один раз.':'');
  if(path.length>cost()) $('sum').textContent='Перевищено бюджет. Приберіть зайві кроки або змініть бюджет.';
  $('save').disabled=!path.length||path.length>cost();
  $('status').textContent='У профілі • '+(p.ascendancy.label||'без сходження')+' · кроків '+(p.ascendancy.nodes?.length||0)+(p.saved?'':' · лише в пам’яті');
}
$('sync').onclick=()=>sync(api.get());
for(const id of ['phase','act','budget']) $(id).onchange=draw;
$('variant').onchange=e=>{variant=e.target.value;draw()};
$('add').onclick=()=>{path.push({id:pick,variant});draw()};
$('undo').onclick=()=>inspect(path.pop().id);
$('empty').onclick=()=>{path=[];inspect(routes[root][0][0])};
$('sample').onclick=()=>{
  path=plans[root].slice(0,cost()).map(([id,v])=>({id,variant:v?String(v):''}));
  inspect(path.at(-1)?.id||routes[root][0][0]);
};
$('save').onclick=()=>{
  const selected=path.map(s=>{
    const n=nodes[s.id], detail=n.variants?.[s.variant]||'';
    return {...s,name:n.name+(detail?' · '+detail.split(' · ')[0]:''),effects:[n.text,detail].filter(Boolean)};
  });
  api.update({ascendancy:{root,label:nodes[root].name,nodes:selected,stats:stats(),budget:cost()}});
  draw();
};
$('clear').onclick=()=>{api.update({ascendancy:{}});sync(api.get())};
sync(api.get());
const off=api.subscribe(p=>{
  if(JSON.stringify(p.ascendancy)!==last) return sync(p);
  if(context!==p.act+p.phase) {
    context=p.act+p.phase;
    $('act').value=p.act;
    $('phase').value=p.phase;
  }
  draw();
});
addEventListener('pagehide',off);
