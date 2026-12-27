'use strict';
(() => {
const profile = window.OroProfile;
const $ = id => document.getElementById(id);
const put = (id, value) => { $(id).textContent = value; };
const fmt = n => Number.isFinite(n) ? +n.toFixed(3) : '—';
// Назва, рівень, сила, спритність, локальні мінімум, максимум та атаки/с.
const bases = [
  ["Ржавый длинный меч (Corroded Longsword)",null,null,null,9,14,1.3],
  ["Волнообразный длинный меч (Rippled Longsword)",16,21,16,18,38,1.25],
  ["Изогнутый клинок (Arced Blade)",27,33,24,30,55,1.3],
  ["Эспадон (Arming Longsword)",45,52,37,46,96,1.2],
  ["Клеймор (Claymore)",51,59,42,67,91,1.2],
  ["Богатый длинный меч (Regalia Longsword)",58,68,48,63,104,1.25],
  ["Жуткий длинный меч (Dread Longsword)",61,75,53,54,112,1.2],
  ["Гибкий клинок (Lithe Blade)",72,89,63,64,118,1.3],
  ["Доспех бродяги (Vagabond Armour)",16,17,17],
  ["Доспех с кольцами (Cloaked Mail)",26,25,25],
  ["Чешуйчатый доспех (Scale Mail)",37,34,34],
  ["Фамильный доспех (Ancestral Mail)",50,44,44],
  ["Ламеллярный доспех (Lamellar Mail)",54,48,48],
  ["Турнирный доспех (Tournament Mail)",67,65,65],
  ["Шлем с козырьком (Visored Helm)",16,15,15],
  ["Шлем с капюшоном (Cowled Helm)",26,22,22],
  ["Закрытый шлем (Closed Helm)",45,36,36],
  ["Украшенный шлем (Decorated Helm)",54,42,42],
  ["Шлем героя (Gallant Helm)",61,48,48],
  ["Шлем чемпиона (Champion Helm)",75,59,59],
  ["Пластинчатые перчатки (Layered Gauntlets)",16,13,13],
  ["Двухслойные перчатки (Doubled Gauntlets)",33,24,24],
  ["Латные перчатки (Plate Gauntlets)",45,32,32],
  ["Полированные перчатки (Burnished Gauntlets)",54,37,37],
  ["Изысканные перчатки (Ornate Gauntlets)",61,42,42],
  ["Древние перчатки (Ancient Gauntlets)",70,52,52],
  ["Сабатоны с ремнями (Braced Sabatons)",16,14,14],
  ["Пластинчатые сабатоны (Stacked Sabatons)",33,26,26],
  ["Сплошные сабатоны (Covered Sabatons)",45,34,34],
  ["Гибкие сабатоны (Flexile Sabatons)",54,40,40],
  ["Тяжёлые сабатоны (Bold Sabatons)",61,45,45],
  ["Сабатоны ветерана (Veteran Sabatons)",65,47,47],
  ["Кольцо с рубином (Ruby Ring)",8,null,null],
  ["Кольцо с сапфиром (Sapphire Ring)",12,null,null],
  ["Кольцо с топазом (Topaz Ring)",16,null,null],
  ["Ремень из сыромятной кожи (Rawhide Belt)",null,null,null],
  ["Алый амулет (Crimson Amulet)",null,null,null],
  ["Жертва Оро (Oro's Sacrifice)",54,62,44]
];
const acts = ['Акт I','Акт II','Акт III','Акт IV','Акт V','Акт VI','Ендгейм'];
const phases = {before:'До Оро',transition:'Перехід',after:'Після Оро'};
const tasks = [
  'Почніть із '+bases[0][0]+'. Порівнюйте знайдені мечі за шкодою та темпом. Зберіть життя.',
  'Оновіть меч і взуття. Закрийте найнижчий опір другим кільцем.',
  'Перевірте влучання на босі та збережіть речі із силою й спритністю.',
  'Підготуйте запасний меч. Перевірте характеристики після зняття старої зброї.',
  'Зіставте втрати й відновлення в серії без убивств. Тримайте запасний комплект.',
  'Перевірте опори в клієнті після зміни зони та повторіть тест на босі.',
  'Змінюйте одну річ за раз. Зіставте зачистку, час боса та пікову втрату життя.'
];
// За бюджетом пріоритети накопичуються зліва направо.
const slots = {
  weapon:['Дворучний меч',[1,2,3,4,5,6,7],'фізична шкода','локальна швидкість','кращий середній удар за збереженого темпу'],
  body:['Нагрудник',[8,9,10,11,12,12,13],'максимум життя','опір вогню','вищі броня й ухилення без втрати життя'],
  helm:['Шолом',[14,15,16,17,17,18,19],'життя','відсутній опір','вищий захист бази'],
  gloves:['Рукавиці',[20,20,21,22,23,24,25],'життя','точність','швидкість атак за достатнього відновлення'],
  boots:['Чоботи',[26,26,27,28,29,30,31],'швидкість руху','життя','відсутній опір'],
  belt:['Пояс',[35],'30–40% до відновлення життя флаконом','життя','опір та місця для оберегів'],
  amulet:['Амулет',[36],'2–4 життя/с','дефіцит сили або спритності','максимум життя'],
  ring1:['Кільце I',[32],'20–30% опору вогню','життя','точність або додатковий опір'],
  ring2:['Кільце II',[33],'20–30% опору холоду','життя','решта опорів або потрібний атрибут']
};
const sums = {str:'Сила',dex:'Спритність',int:'Інтелект',life:'Життя',armour:'Броня',fireRes:'Опір вогню, %',regen:'Життя/с',damagePct:'Шкода атак, %',speedPct:'Швидкість атак, %'};
const extra = {coldRes:'Опір холоду, %',lightRes:'Опір блискавці, %',chaosRes:'Опір хаосу, %',evasion:'Ухилення',accuracy:'Точність',move:'Рух, %'};
const local = {minHit:'Мін. шкода',maxHit:'Макс. шкода',aps:'Атак/с'};
const fields = {...sums,...extra,...local};
let active = 'weapon', dirty = false, snapshot;
const buttons = {};
for(const [key,[label]] of Object.entries(slots)){
  const btn = document.createElement('button');
  btn.append(label, document.createElement('span'));
  btn.onclick = () => {
    if(dirty){put('error','Спершу збережіть або скасуйте зміни слота.'); return;}
    active = key;
    render(profile.get());
  };
  buttons[key] = btn;
  document.querySelector('nav').append(btn);
}
acts.forEach((name,i) => $('act').add(new Option(name,i+1)));
Object.entries(phases).forEach(([key,label]) => $('phase').add(new Option(label,key)));
for(const [container,group] of [[document.querySelector('#weapon .grid'),local],[$('stats'),sums],[$('more'),extra]]){
  for(const [key,label] of Object.entries(group)){
    const wrap = document.createElement('label'), input = document.createElement('input');
    input.id = key;
    input.inputMode = 'decimal';
    input.maxLength = 14;
    wrap.append(label,input);
    container.append(wrap);
  }
}
function requirements(row,p,key){
  const old = p.equipment.slots?.[key] || {};
  const check = (name,value,limit) => {
    if(!limit) return '';
    return name+' '+limit+(value==null?' (?)':value<limit?' (бракує '+fmt(limit-value)+')':' ✓');
  };
  const available = k => p.totals[k]==null ? null : p.totals[k]-(old[k]??0);
  return [check('рівень',p.level,row[1]),check('сила',available('str'),row[2]),check('спритність',available('dex'),row[3])].filter(Boolean).join(' · ');
}
function plan(p){
  const i = Number($('act').value || p.act)-1, phase = $('phase').value || p.phase;
  const tier = $('tier').selectedIndex;
  const [title,ids,...priority] = slots[active];
  const sword = active==='weapon', oro = sword && phase!=='before';
  const fallback = bases[ids[i]??ids[0]], row = oro ? bases[37] : fallback;
  put('task',acts[i]+' · '+phases[phase]+' — '+tasks[i]+ ' '+({
    before:'Не розраховуйте на вміння унікального меча.',
    transition:'Перевірте опір вогню, пікову втрату та відновлення з 06 перед заміною.',
    after:'Контролюйте повторні активації. Підпал гарантовано лише по цілі з повним здоров’ям.'
  })[phase]);
  put('gate','Вимоги Оро без поточної зброї · '+requirements(bases[37],p,'weapon')+' · За частковими сумами, без оцінки виживання.');
  put('title',title);
  put('base',row[0]);
  put('needs',requirements(row,p,active) || 'Перевірте вимоги конкретного предмета в клієнті.');
  if(oro) priority.splice(0,3,'перевірений екземпляр, вогонь (234–268) — (332–410)','вищий середній удар','14–22% швидкості лише в межах компенсації');
  let note = '';
  if(sword) note = oro ? ' Запасний варіант — '+fallback[0]+'.' : ' База без афіксів — '+row[4]+'–'+row[5]+' фізичної шкоди, '+row[6]+' атаки/с.';
  if(active==='ring2') note = ' Якщо бракує опору блискавці — '+bases[34][0]+' від рівня 16, +20–30%.';
  put('priority','Пріоритети за бюджетом — '+priority.slice(0,tier+1).join(' → ')+'.'+note);
  const desert = 'Руна пустыни (Desert Rune)';
  const rune = sword ? (oro ? desert+' додає 7–11 вогню. Фізичний бонус тут не плануйте.' :
    'Руна железа (Iron Rune) дає +16% фізичної шкоди. Порівняйте з 7–11 вогню від '+desert+'.') :
    desert+' для вогню, Руна ледника (Glacial Rune) для холоду або Руна шторма (Storm Rune) для блискавки. Кожна дає +14% відповідного опору.';
  put('rune',['weapon','body','helm','boots','gloves'].includes(active) ?
    'Від рівня 15 у сумісному гнізді. '+rune : 'Руни зброї та броні в цей слот не закладаємо.');
}
function aggregate(items){
  return Object.fromEntries(Object.keys(sums).map(k=>{
    const values = Object.values(items).map(v=>v?.[k]).filter(Number.isFinite);
    return [k,values.length ? +values.reduce((a,b)=>a+b,0).toFixed(6) : null];
  }));
}
function render(p){
  const e = p.equipment, items = e.slots || {};
  put('profile','Рівень '+p.level+' · '+acts[p.act-1]+' · '+phases[p.phase]+(p.saved?'':' · Немає збереження на диску'));
  plan(p);
  for(const [key,btn] of Object.entries(buttons)){
    btn.setAttribute('aria-pressed',String(active===key));
    btn.lastElementChild.textContent = items[key]?.name || (items[key]?'Внесено':'Не внесено');
  }
  $('totals').replaceChildren();
  for(const [k,label] of Object.entries(sums)){
    const dt=document.createElement('dt'),dd=document.createElement('dd');
    dt.textContent=label;
    dd.textContent=fmt(e.stats?.[k]);
    $('totals').append(dt,dd);
  }
  const valid = [e.minHit,e.maxHit,e.aps].every(Number.isFinite);
  put('dps','Базова шкода зброї/с · '+(valid ? fmt((e.minHit+e.maxHit)*e.aps/2) : '—')+' · Без уміння, критів і захисту цілі.');
  if(dirty) return;
  const item = items[active] || {};
  snapshot = JSON.stringify(item);
  $('weapon').hidden = active!=='weapon';
  for(const k of ['name','note',...Object.keys(fields)]) $(k).value = item[k]??'';
  put('status','');
  put('error','');
}
for(const id of ['act','phase','tier']) $(id).onchange = () => plan(profile.get());
$('editor').oninput = () => {dirty=true;put('status','Є незбережені зміни');put('error','');};
$('cancel').onclick = () => {dirty=false;render(profile.get());};
$('editor').onsubmit = event => {
  event.preventDefault();
  const e = profile.get().equipment, items = {...e.slots};
  if(snapshot!==JSON.stringify(items[active]||{})) return put('error','Слот змінено в іншій вкладці. Скасуйте чернетку й перевірте нові дані.');
  const item = {name:$('name').value.trim(), note:$('note').value.trim()};
  for(const [k,label] of Object.entries(fields)){
    if(active!=='weapon' && k in local) continue;
    const raw = $(k).value.trim().replace(',','.');
    if(!raw) continue;
    if(!/^-?(?:\d+\.?\d*|\.\d+)$/.test(raw) || (k in local && Number(raw)<0) || (k==='aps' && Number(raw)===0)){
      $(k).focus();
      return put('error','Перевірте число в полі «'+label+'». Швидкість зброї має бути додатною.');
    }
    item[k]=Number(raw);
  }
  if(item.minHit>item.maxHit) return put('error','Мінімальна шкода перевищує максимальну.');
  if(!item.name && !item.note && Object.keys(item).length===2) delete items[active];
  else items[active]=item;
  const w=items.weapon||{};
  dirty=false;
  const p=profile.update({equipment:{...e,slots:items,stats:aggregate(items),label:w.name||'',
    minHit:w.minHit??null,maxHit:w.maxHit??null,aps:w.aps??null}});
  render(p);
  put('status',p.saved?'Збережено у профілі':'Зміни діють лише в поточній вкладці');
};
render(profile.get());
const off=profile.subscribe(render);
addEventListener('pagehide',off,{once:true});
})();
