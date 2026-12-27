'use strict';
const $ = id => document.getElementById(id);
const {acts, route, points, edges} = treeData;
const names = ['Шкода й регенерація', 'Швидкість і дворучна зброя', 'Лють, вогонь та оглушення', 'Броня та опори', 'Підпал і викрадення', 'Захист від вогню', 'Точність, броня й лють'];
const keys = new Map(route.map((r,i)=>[r.node,i+1]));
keys.set('50986',0);
const profile = window.OroProfile;
const progress = n => Number.isInteger(n) && n>=0 && n<=124 ? n : 0;
let legacy = 0;
try { legacy = progress(Number(localStorage.getItem('passive-tree.route.1.0.1'))) } catch {}
let state = profile.get(), done = progress(state.tree.done), saved = state.saved;
const fields = ['level','quests','extra'];
const limits = [[1,100],[0,12],[0,3]];
function scenarioMode(p){
  const s=p.tree.scenario;
  if(s==='plan')return 'plan';
  if(fields.every((key,i)=>Number.isInteger(s?.[key]) && s[key]>=limits[i][0] && s[key]<=limits[i][1]))return 'manual';
  return 'profile';
}
function choicesOf(p){
  return p.tree.choices && typeof p.tree.choices==='object' ? p.tree.choices : {};
}
function publish(patch){
  const p=profile.get();
  const tree={...p.tree,...patch};
  if(patch.scenario && typeof patch.scenario==='object')tree.manual=patch.scenario;
  const n=progress(tree.done);
  if(tree.done!=null)tree.done=n;
  tree.stats=treeContribution(route.slice(0,n),choicesOf({tree})).stats;
  tree.label='Дерево · '+n+' очок';
  profile.update({tree});
}
const guidance={
  before:'№1–39 — дворучна зброя й швидкість. №40–69 — оглушення, броня та опори. Без підпалу на №70–72 порівняй №96, 97 і 95 від уже взятих №1 та 43.',
  transition:'Перед №70 перевір меч, опір, самопошкодження й джерело викрадення від вогню. Якщо викрадення немає, замість №73–75 можна раніше пройти №80–82 від №52 до захисту.',
  after:'№70–72 залежать від підпалу, люті й самоцвіту. №73–79 та 87–91 перевір із викраденням, №83–86 — із захистом. Далі звір точність і броню. №124 умовний.'
};
function showProfile(){
  const p=state;
  const {stats,flexible}=treeContribution(route.slice(0,done),choicesOf(p));
  const gap=p.points-done;
  const candidates={
    before:[70,71,72,96,97,95],
    transition:[73,74,75,80,81,82],
    after:[83,86,89,91,94,124]
  };
  $('swap').replaceChildren(...candidates[p.phase].map(i=>{
    const button=document.createElement('button');
    button.textContent='№'+i;
    button.title=route[i-1].tip;
    button.onclick=()=>selectNode(i);
    return button;
  }));
  $('actual').textContent=p.name+' · '+acts[p.act-1].name+' · рів. '+p.level+' · '+done+'/'+p.points+' очок'+
    (gap<0?' · понад бюджет на '+(-gap):' · вільно '+gap);
  for(const b of document.querySelectorAll('[data-phase]'))b.setAttribute('aria-pressed',b.dataset.phase===p.phase);
  $('phaseTip').textContent=guidance[p.phase]+' Перегляд актів і замін не змінює маршрут.';
  const total=k=>{
    const values=[p.base,p.equipment.stats,p.ascendancy.stats,stats].map(s=>s?.[k]).filter(Number.isFinite);
    return values.length ? values.reduce((a,b)=>a+b,0) : null;
  };
  const need=(k,limit)=>{
    const value=total(k);
    return (value??'—')+'/'+limit+(value===null?' (невідомо)':value<limit?' (бракує '+(limit-value)+')':'');
  };
  $('requirements').textContent='Оро · рівень '+p.level+'/54 · сила '+need('str',62)+' · спритність '+need('dex',44)+' · часткові суми';
  const plus=k=>stats[k]===undefined?'—':'+'+stats[k];
  $('treeTotals').textContent='Сила '+plus('str')+' · Спритність '+plus('dex')+' · Інтелект '+plus('int');
  $('attackTotals').textContent='Збільшення у відсоткових пунктах · шкода атак '+plus('damagePct')+' · швидкість атак '+plus('speedPct')+' · опір вогню '+plus('fireRes');
  $('deficit').textContent='Поза деревом для меча потрібно щонайменше '+Math.max(0,62-(stats.str??0))+' сили та '+Math.max(0,44-(stats.dex??0))+' спритності за стандартних вимог.';
  const choices=choicesOf(p);
  const assigned=flexible.filter(n=>['str','dex','int'].includes(choices[n.key])).length;
  $('choiceTitle').textContent='Характеристики +5 · вибрано '+assigned+' з '+flexible.length;
  const active=document.activeElement?.dataset.choice;
  $('choices').replaceChildren(...flexible.map(n=>{
    const label=document.createElement('label');
    label.textContent='№'+keys.get(n.node);
    const select=document.createElement('select');
    select.dataset.choice=n.key;
    for(const [key,title] of [['','Не вибрано'],['str','Сила'],['dex','Спритність'],['int','Інтелект']]){
      select.add(new Option(title,key,false,choices[n.key]===key));
    }
    select.onchange=()=>publish({choices:{...choicesOf(profile.get()),[n.key]:select.value}});
    label.append(select);
    return label;
  }));
  if(active)Array.from($('choices').querySelectorAll('select')).find(s=>s.dataset.choice===active)?.focus({preventScroll:true});
  $('ascName').textContent=p.ascendancy.label||'Ще не вибрано';
  const nodes=Array.isArray(p.ascendancy.nodes)?p.ascendancy.nodes:[];
  $('ascNodes').replaceChildren(...nodes.map(n=>{
    const li=document.createElement('li');
    li.textContent=[n?.name,n?.id].filter(Boolean).join(' · ');
    return li;
  }));
  $('ascNote').textContent='Внески 03 у вимогах враховано один раз. Додаткові очки вказуй у профілі лише після отримання. Вибір підкласу не змінює .build.';
  $('legacy').hidden=!(legacy && p.tree.done==null);
  $('legacy').textContent='Перенести старий прогрес · '+legacy+' очок';
  $('sync').hidden=!done || JSON.stringify(p.tree.stats)===JSON.stringify(stats);
}
function budgetView(){
  const mode=scenarioMode(state);
  $('scenarioManual').hidden=mode==='manual' || scenarioMode({tree:{scenario:state.tree.manual}})!=='manual';
  const a=acts[stage];
  const source=mode==='manual'?state.tree.scenario:mode==='plan'?{level:a.level,quests:a.bonus/2,extra:0}:state;
  for(const key of fields){
    if(document.activeElement!==$(key))$(key).value=source[key];
  }
  $('scenarioHint').textContent={manual:'Ручний сценарій',profile:'Поточні дані профілю',plan:'План переглянутого акту'}[mode];
  calculate();
}
let selected = Math.min(done+1,124), stage, mode = 'Act', scale, cx, cy;
const stageOf = i => i > 123 ? 6 : acts.findIndex(a=>a.end>=i);
const start = () => (acts[stage-1]?.end || 0)+1;
const end = () => stage===6 ? 124 : acts[stage].end;
const chart = $('chart');

function draw(){
  const w=chart.clientWidth, h=chart.clientHeight;
  const xy = ([x,y]) => [(x-cx)*scale+w/2,(y-cy)*scale+h/2];
  const pos = k => xy(points[k]);
  const pieces = [];
  const line = (a,b,color,width,opacity=1)=>{
    const [x,y]=pos(a), [u,v]=pos(b);
    pieces.push(`<path d="M${x} ${y}L${u} ${v}" stroke="${color}" stroke-width="${width}" opacity="${opacity}"/>`);
  };
  const [ox,oy]=pos('50986');
  pieces.push(`<g stroke="#c39d59" opacity=".15" fill="none" transform="translate(${ox} ${oy})">`);
  for(const r of [34,41,49,115,119,186,282,287,379]){
    pieces.push(`<circle r="${r}" stroke-dasharray="${r===41?'1 3':'none'}" stroke-width="${r===41?6:1}"/>`);
  }
  for(let j=0;j<12;j++) pieces.push(`<path transform="rotate(${j*30})" d="M0 34L6 48 0 112 -6 48Z M0 118V380"/>`);
  pieces.push('</g>');
  for(const [a,b] of edges) line(a,b,'#465352',1,.6);
  for(const k in points){
    if(keys.has(k)) continue;
    const [x,y] = pos(k);
    pieces.push(`<circle cx="${x}" cy="${y}" r="3" fill="#1c282a" stroke="#475658"/>`);
  }
  const paint=i=> i<=done ? '#79c8b6' : i<=acts[stage].end ? '#e2b878' : '#718080';
  route.forEach((r,j)=>{
    const a=r.parent ? route[r.parent-1].node : '50986';
    line(a,r.node,paint(j+1),j+1===selected?4:2,j+1<=Math.max(done,acts[stage].end)?1:.42);
  });
  pieces.push(`<g transform="translate(${ox} ${oy})"><path d="M0 -16L16 0 0 16 -16 0Z" fill="#352d20" stroke="#e2b878"/><text y="5" fill="#e2b878" font-family="Georgia" text-anchor="middle">D</text></g>`);
  const radius=Math.max(3,Math.min(15,scale*74));
  const drawNode=(i)=>{
    const r=route[i-1], [x,y]=pos(r.node), focus=i===selected;
    const size = focus ? Math.min(16,radius+4) : radius+(r.big?2:0);
    const color=paint(i);
    const fill=focus?'#f4d69e':i<=done?'#214541':i<=acts[stage].end?'#322b21':'#172125';
    pieces.push(`<g data-i="${i}" transform="translate(${x} ${y})"><title>№${i} · ${r.title} — ${r.tip}</title>`);
    if(focus || r.big) pieces.push(`<circle r="${size+4}" fill="none" stroke="${focus?'#f2cf8d':color}" opacity=".72"/>`);
    pieces.push(`<circle r="${size}" fill="${fill}" stroke="${color}" stroke-width="1.6"/>`);
    if(focus || size>=5.2) pieces.push(`<text y="0.5" text-anchor="middle" dominant-baseline="central" fill="${focus?'#1a1c1c':color}" font-size="${Math.min(size*(i>99?.82:1.15),13)}" font-weight="600">${i}</text>`);
    pieces.push('</g>');
  };
  route.forEach((r,j)=>{if(j+1!==selected)drawNode(j+1)});
  drawNode(selected);
  chart.innerHTML=pieces.join('');
}
function fit(all=false){
  const coords=all ? route.slice() : route.slice(start()-1,end());
  if(all || stage===0)coords.push({x:points['50986'][0],y:points['50986'][1]});
  const xs=coords.map(r=>r.x), ys=coords.map(r=>r.y);
  cx=(Math.max(...xs)+Math.min(...xs))/2;
  cy=(Math.max(...ys)+Math.min(...ys))/2;
  scale=Math.min((chart.clientWidth-88)/(Math.max(...xs)-Math.min(...xs)),(chart.clientHeight-88)/(Math.max(...ys)-Math.min(...ys)),.3);
  draw();
}
function focusNode(){
  const r=route[selected-1];
  cx=r.x; cy=r.y; scale=Math.max(scale,.20);
  draw();
}
function zoom(f,x=0,y=0){
  const s=Math.min(.85,Math.max(.012,scale*f));
  cx+=x*(1/scale-1/s); cy+=y*(1/scale-1/s); scale=s;
  draw();
}
let drag;
chart.onpointerdown=e=>{
  drag={x:e.clientX,y:e.clientY,cx,cy,index:Number(e.target.closest('[data-i]')?.dataset.i)};
  chart.setPointerCapture(e.pointerId);
};
chart.onpointermove=e=>{
  if(!drag)return;
  const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
  if(Math.hypot(dx,dy)>4)drag.moved=true;
  if(drag.moved){cx=drag.cx-dx/scale;cy=drag.cy-dy/scale;draw()}
};
chart.onpointerup=()=>{
  if(drag?.index && !drag.moved) selectNode(drag.index,false);
  drag=null;
};
chart.onpointercancel=()=>drag=null;
chart.addEventListener('wheel',e=>{
  e.preventDefault();
  const b=chart.getBoundingClientRect();
  zoom(e.deltaY<0?1.2:1/1.2,e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2);
},{passive:false});
$('plus').onclick=()=>zoom(1.3);
$('minus').onclick=()=>zoom(1/1.3);
$('center').onclick=focusNode;
$('fit').onclick=()=>fit(true);
new ResizeObserver(()=>fit()).observe(chart);

function renderList(){
  const list=$('list');
  const rows=[];
  for(const key of ['Act','Taken','All']) $('list'+key).setAttribute('aria-pressed',key===mode);
  route.forEach((r,j)=>{
    const i=j+1;
    if(mode==='Act' && (i<start()||i>end()) || mode==='Taken' && i>done)return;
    const label=i===124?'Умовне очко':r.parent?'Від №'+r.parent:'Від старту';
    rows.push(`<button data-i="${i}" class="step ${i===selected?'active':''} ${i<=done?'done':''}" aria-current="${i===selected?'step':'false'}"><b>${i}</b><span><strong>${i<=done?'✓ Взято · ':''}${label}</strong>${r.title}<em>${r.tip}</em></span></button>`);
  });
  list.innerHTML=rows.join('') || '<p style="padding:16px">Познач першу витрату очка під картою.</p>';
  const item=list.querySelector('.active');
  if(item)list.scrollTop+=item.getBoundingClientRect().top-list.getBoundingClientRect().top-list.clientHeight/3;
  else list.scrollTop=0;
}
function calculate(){
  const fields=['level','quests','extra'].map($);
  if(fields.some(el=>!el.value || !el.validity.valid)){
    $('result').textContent='Вкажи рівень 1–100, нагороди 0–12 та додаткові очки 0–3.';
    return;
  }
  const [level,quests,extra]=fields.map(el=>Number(el.value));
  const total=level-1+quests*2+extra;
  $('result').textContent=`${level-1} + ${quests*2} + ${extra} = ${total} · ${done<=total?'Вільно '+(total-done):'Понад бюджет '+(done-total)}${total>124?' · Поза маршрутом '+(total-124):''}`;
}
function render(){
  const a=acts[stage], r=route[selected-1];
  showProfile();
  [...$('acts').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===stage));
  $('theme').textContent=names[stage];
  $('stage').textContent=a.name+' · №'+start()+'–'+a.end+' · план до рівня '+a.level;
  $('budget').textContent=(a.level-1)+' за рівні + '+a.bonus+' за кампанію = '+a.end;
  $('rewards').textContent=a.note;
  $('sources').innerHTML=a.sources.map((url,i)=>`<a href="${url}" target="_blank" rel="noopener">${['Завдання EN','Завдання RU','Нагороди',stage===6?'Ендгейм':'Перелік 1.0','Рівні','GGG'][i]}</a>`).join('');
  $('meta').textContent='№'+selected+' · '+(r.parent?'від №'+r.parent:'від старту')+(selected===124?' · умовно, поза .build':'')+(selected<=done?' · взято':'');
  $('selected').textContent=r.title;
  $('tip').textContent=r.tip;
  $('stats').innerHTML=[...r.stats, r.key+' · '+r.node+(r.override?' → '+r.override:'')].join('<br>');
  $('prev').disabled=selected===1;
  $('next').disabled=selected===124;
  $('take').textContent=selected<=done?'Залишити до №'+(selected-1):selected===done+1?'Взяти №'+selected:'Позначити №1–'+selected;
  $('resume').disabled=done===124;
  $('undo').disabled=!done;
  $('count').textContent=done===124?'123 + 1':done+' / 123';
  document.querySelector('progress').value=Math.min(done,123);
  $('status').textContent=!saved?'Прогрес лише в цій вкладці':done===124?'Умовне очко враховано':done===123?'Базовий маршрут завершено':'Наступне очко №'+(done+1)+' · '+acts[stageOf(done+1)].name;
  renderList();budgetView();
}
function selectNode(i,center=true){
  selected=i;
  stage=stageOf(i);
  if(mode==='Taken' && i>done)mode='Act';
  render();
  if(center)focusNode();else draw();
}
function mark(i){
  publish({done:i});
  selectNode(Math.min(i+1,124));
}
acts.forEach((a,i)=>{
  const b=document.createElement('button');
  b.innerHTML=a.name+'<span>до '+a.level+' рів. · '+a.end+'</span>';
  b.onclick=()=>{
    stage=i;mode='Act';
    selected=done+1>=start() && done+1<=end()?done+1:start();
    render();fit();
  };
  $('acts').append(b);
});
$('list').onclick=e=>{
  const b=e.target.closest('[data-i]');
  if(b)selectNode(+b.dataset.i);
};
for(const k of ['Act','Taken','All'])$('list'+k).onclick=()=>{mode=k;renderList()};
$('prev').onclick=()=>selectNode(selected-1);
$('next').onclick=()=>selectNode(selected+1);
$('resume').onclick=()=>selectNode(done+1);
$('take').onclick=()=>mark(selected<=done?selected-1:selected);
$('undo').onclick=()=>mark(done-1);
function viewAct(){
  stage=state.act-1;
  selected=done+1>=start() && done+1<=end()?done+1:start();
}
$('legacy').onclick=()=>{if(profile.get().tree.done==null)mark(legacy)};
$('sync').onclick=()=>publish({});
for(const b of document.querySelectorAll('[data-phase]'))b.onclick=()=>profile.update({phase:b.dataset.phase});
for(const id of fields)$(id).oninput=()=>{
  calculate();
  if(fields.every(k=>$(k).value && $(k).validity.valid)){
    publish({scenario:Object.fromEntries(fields.map(k=>[k,Number($(k).value)]))});
  }
};
$('scenarioManual').onclick=()=>publish({scenario:profile.get().tree.manual});
$('scenarioPlan').onclick=()=>{publish({scenario:'plan'});budgetView()};
$('scenarioProfile').onclick=()=>{publish({scenario:null});budgetView()};
function receive(p){
  const changed=p.act!==state.act;
  state=p;
  done=progress(p.tree.done);
  saved=p.saved;
  if(changed){viewAct();mode='Act'}
  render();
  if(changed)fit();else draw();
}
// Перенесений профіль ще не містить внесків. Ініціалізуємо їх до підписки.
if(done>0 && state.tree.stats==null){
  publish({});
  state=profile.get();
  saved=state.saved;
}
viewAct();
let off=profile.subscribe(receive);
addEventListener('pagehide',()=>off());
addEventListener('pageshow',e=>{
  if(e.persisted){off=profile.subscribe(receive);receive(profile.get())}
});
render();fit();
