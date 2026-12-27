'use strict';
const $ = id => document.getElementById(id);
const {acts, route, points, edges} = treeData;
const names = ['Шкода й регенерація', 'Швидкість і дворучна зброя', 'Лють, вогонь та оглушення', 'Броня та опори', 'Підпал і викрадення', 'Захист від вогню', 'Точність, броня й лють'];
const keys = new Map(route.map((r,i)=>[r.node,i+1]));
keys.set('50986',0);
const storageKey = 'passive-tree.route.1.0.1';
let custom=false, done = 0, saved = true;
try {
  const stored = Number(localStorage.getItem(storageKey));
  if (Number.isInteger(stored) && stored >= 0 && stored <= 124) done = stored;
} catch { saved = false; }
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
  renderList();calculate();
}
function selectNode(i,center=true){
  selected=i;
  stage=stageOf(i);
  if(mode==='Taken' && i>done)mode='Act';
  render();
  if(center)focusNode();else draw();
}
function mark(i){
  done=i;
  try{localStorage.setItem(storageKey,String(done))}catch{saved=false}
  selectNode(Math.min(i+1,124));
}
acts.forEach((a,i)=>{
  const b=document.createElement('button');
  b.innerHTML=a.name+'<span>до '+a.level+' рів. · '+a.end+'</span>';
  b.onclick=()=>{
    stage=i;mode='Act';
    if(!custom){$('level').value=a.level;$('quests').value=a.bonus/2}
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
stage=stageOf(selected);
$('level').value=acts[stage].level;
$('quests').value=acts[stage].bonus/2;
$('extra').value=0;
for(const id of ['level','quests','extra'])$(id).oninput=()=>{custom=true;calculate()};
render();fit();
