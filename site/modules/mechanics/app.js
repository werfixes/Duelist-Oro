const api=window.OroProfile;
const el=id=>document.getElementById(id);
const fmt=v=>Number.isFinite(v)?v.toLocaleString('uk-UA',{maximumFractionDigits:2}):'—';
const phases={before:'До меча',transition:'Перехід',after:'Після переходу'};
const acts=['Акт I','Акт II','Акт III','Акт IV','Акт V','Акт VI','Ендгейм'];
const plan=[
  'Зафіксуйте діапазон стартової зброї й час зачистки.',
  'Зіставте заміну зброї з підвищенням швидкості.',
  'Перевірте влучання по одній цілі під час руху.',
  'Зіставте попередню атаку із серією лише після перевірки вимог меча й захисту.',
  'Порівняйте короткі серії з паузами та стабільне полум’я.',
  'Перевірте втрати темпу під час ухилення й відновлення.',
  'Порівняйте пробиття, крит і темп за однакового бюджету та опору.'
];
const advice=[
  'Група · Підсумуйте влучання по всій групі зі схожим опором. Для підпалу введіть суму активного часу всіх цілей у % вікна. Перевірте також час зачистки.',
  'Рідкісний ворог · Врахуйте тільки влучання по ньому. Вкажіть фактичний опір з модифікаторами та частку часу горіння.',
  'Бос · Врахуйте одну ціль і час руху, пауз та фаз. Не підставляйте всю серію як гарантовані влучання.'
];
const fields=[
  'Зброя та вміння',
  ['lo','Мінімум зброї'],['hi','Максимум зброї'],
  ['skill','Шкода атаки, ×'],['fire','Частка вогню до бонусу, %',0,100],
  ['inc','Сума збільшень, %',-100],['more','Інші множники, ×',0,null,1],
  ['crit','Крит серед влучань, %',0,100],['bonus','Бонус криту, %',0,null,100],
  ['pen','Пробиття вогню, %',0,null,0],['loss','Зниження решти шкоди, %',-1000,100],
  'Темп та влучання',
  ['uses','Активації/с за все вікно'],['hits','Влучання за активацію'],
  ['n','Полум’я після приросту',1,10],
  ['aps','Атак/с зброї'],['speed','Збільшення швидкості, %',-100],['factor','Швидкість уміння, ×'],
  'Підпал · за наявності вимірів',
  ['uptime','Час горіння, %'],['seed','Вогонь активного влучання']
];
let p=api.get();
acts.forEach(name=>el('act').add(new Option(name)));
el('act').selectedIndex=p.act-1;
el('target').selectedIndex=2;
function card(id,name,oro) {
  const root=document.createElement('article');
  root.innerHTML='<h2></h2><label>Модель<select><option>Звичайна атака</option><option>Жертва Оро (Oro’s Sacrifice) · Адский шаг (Infernal Step)</option></select></label><div class="fields"></div><output></output><button></button><button>Очистити ручні значення</button>';
  root.querySelector('h2').textContent=name;
  const select=root.querySelector('select');
  select.selectedIndex=Number(oro);
  const grid=root.querySelector('.fields');
  const inputs={};
  for(const spec of fields){
    if(typeof spec==='string'){
      const h=document.createElement('h3');h.textContent=spec;grid.append(h);continue;
    }
    const [k,title,min=0,max]=spec;
    const label=document.createElement('label');
    label.textContent=title;
    const input=document.createElement('input');
    input.id=id+'-'+k;input.type='number';input.step=k==='n'?1:'any';
    input.min=min;if(max!=null)input.max=max;
    label.append(input);grid.append(label);inputs[k]=input;
  }
  const [send,reset]=root.querySelectorAll('button');
  send.textContent='Передати цей варіант у захист';
  reset.onclick=()=>{Object.values(inputs).forEach(i=>i.value='');refresh()};
  send.onclick=()=>{
    const {uses,n,oro}=read();
    const label=name+' · '+select.value+' · '+el('target').value;
    api.update({mechanics:{...api.get().mechanics,label,usesPerSecond:oro?uses:0,stacks:oro?n:0}});
  };
  function read(){
    const oro=!!select.selectedIndex;
    const {equipment:e,skills:s,totals:t}=p;
    const defaults={lo:e.minHit,hi:e.maxHit,aps:e.aps,inc:t.damagePct,speed:t.speedPct,
      skill:oro?1.49:s.multiplier,factor:oro ? .49:s.speedFactor,fire:oro?100:null};
    const x={oro};
    inputs.n.parentElement.hidden=!oro;
    if(el('target').selectedIndex)inputs.uptime.max=100;
    else inputs.uptime.removeAttribute('max');
    for(const [k,,,,neutral] of fields.filter(Array.isArray)){
      const input=inputs[k], fallback=defaults[k]??neutral;
      input.placeholder=Number.isFinite(fallback)?String(fallback):'Невідомо';
      x[k]=!input.validity.valid?null:input.value===''?fallback:input.valueAsNumber;
    }
    send.disabled=oro && !(Number.isFinite(x.uses)&&Number.isFinite(x.n));
    return x;
  }
  function draw(res){
    const x=read(),m=estimate(x,res);
    const lines=[
      'Середнє влучання до / після захисту　'+fmt(m.raw)+' / '+fmt(m.hit),
      'DPS ударів　'+fmt(m.direct)+'　·　Підпал　'+fmt(m.burn),
      'Базовий темп з модифікаторами　'+fmt(m.rate)+'/с · без пауз і серій'
    ];
    if(x.oro)lines.push('Ударів за описом　'+fmt(x.n?2+3*x.n:null)+'　·　Вхідна шкода　'+fmt(m.self)+'/дію');
    if(m.error)lines.unshift(m.error);
    if(x.oro && !/оро|oro/i.test(p.equipment.label||'') && (!inputs.lo.value||!inputs.hi.value))
      lines.unshift('Звірте зброю. Введіть обидві межі меча вручну, якщо профіль містить іншу зброю.');
    if(!Number.isFinite(m.direct))lines.push('Уточніть базу, частки, крит, опір і темп. Для невогняної частини потрібне її зниження.');
    if(Number.isFinite(m.direct)){
      const gains=[['+5 в.п. криту',{crit:Math.min(100,x.crit+5)}],
        ['+10 пробиття',{pen:(x.pen??0)+10}],['+10% активацій',{uses:x.uses*1.1}],
        ['Разом',{crit:Math.min(100,x.crit+5),pen:(x.pen??0)+10,uses:x.uses*1.1}]];
      lines.push('Δ DPS ударів за незмінних інших умов');
      for(const [title,patch] of gains)lines.push(title+'　'+fmt(estimate({...x,...patch},res).direct-m.direct));
      if(x.oro)lines.push('Швидші активації також збільшують вхідну шкоду за секунду.');
    }
    root.querySelector('output').textContent=lines.join('\n');
    return m;
  }
  document.querySelector('.pair').append(root);
  return {draw,fill(oro,data){
    select.selectedIndex=Number(oro);
    for(const [k,i] of Object.entries(inputs))i.value=data[k]??'';
  }};
}
const left=card('a','А · База',p.phase==='after');
const right=card('b','Б · Альтернатива',p.phase!=='before');
function metric(id,title,n){
  const value=document.createElement('strong');value.textContent=fmt(n);
  el(id).replaceChildren(title,value);
}
function refresh(){
  const r=el('res'),res=r.validity.valid?r.valueAsNumber:null;
  const a=left.draw(res),b=right.draw(res);
  const total=Number.isFinite(a.total)&&Number.isFinite(b.total);
  const key=total?'total':'direct',d=b[key]-a[key];
  metric('a','А · DPS',a[key]);metric('b','Б · DPS',b[key]);
  metric('delta','Б − А · DPS',d);
  el('comparison').textContent=(total?'Удари й підпал':'Лише удари для обох · підпал неповний')+
    (a[key]>0&&Number.isFinite(d)?'　·　Зміна '+fmt(100*d/a[key])+'%':'')+
    '　·　Зіставляйте однакові вікна. Після зміни цілі оновіть влучання й опір.';
  el('tip').textContent=plan[el('act').selectedIndex]+' '+advice[el('target').selectedIndex];
}
function render(next){
  p=next;
  el('profile').textContent=acts[p.act-1]+' · '+phases[p.phase]+' · Рівень '+p.level+
    '　/　Для меча потрібно 54 рівні, 62 сили, 44 спритності. У профілі '+fmt(p.totals.str)+' сили й '+fmt(p.totals.dex)+' спритності.';
  el('source').textContent='Підказки з профілю · '+[p.equipment,p.skills,p.tree,p.ascendancy].map(s=>s.label||'—').join(' / ')+
    '. Суми часткові. Для іншого комплекту замініть значення вручну. Підтримки не додаються автоматично.';
  const m=p.mechanics;
  el('status').textContent=(p.saved?'':'Збереження недоступне. ')+(m.label?'У захисті · '+m.label+' · '+fmt(m.usesPerSecond)+' активацій/с · полум’я '+fmt(m.stacks):'У захист ще нічого не передано.');
  refresh();
}
el('demo').onclick=()=>{
  const data={lo:234,hi:332,skill:1.49,inc:0,crit:5,bonus:100,fire:100,pen:0,
    more:1,uses:.5,hits:2,n:1,aps:1.43,speed:0,factor:.49,uptime:50,seed:500};
  el('res').value=30;
  left.fill(true,data);right.fill(true,{...data,pen:15,crit:10,seed:500});
  el('demo').textContent='Повторити умовний приклад';
  refresh();
};
document.addEventListener('input',refresh);
document.addEventListener('change',refresh);
render(p);
const off=api.subscribe(render);
window.addEventListener('pagehide',off,{once:true});
