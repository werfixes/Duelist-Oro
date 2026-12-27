'use strict';
const profile = window.OroProfile;
const el = id => document.getElementById(id);
const put = (id, value) => { el(id).textContent = value; };
const fmt = v => v == null ? '—' : v === Infinity ? '∞' :
  v !== 0 && Math.abs(v) < .01 ? (v < 0 ? '−<0,01' : '<0,01') :
  v.toLocaleString('uk-UA', {maximumFractionDigits:2});
const acts = ['I','II','III','IV','V','VI','Ендгейм'];
const tips = [
  'Запиши здоров’я та відновлення у спокої.',
  'Перевір запас після зміни броні та вимог до характеристик.',
  'Звір опір у клієнті й оціни втрату характеристик при заміні зброї.',
  'Звір вимоги меча після зняття попередньої зброї. Акт не гарантує переходу.',
  'Перерахуй запас після зміни опорів і перевір боса окремо.',
  'Зістав темп на групі та після втрати цілі.',
  'Повтори оцінку під модифікаторами локації й заклади резерв на вхідний удар.'
];
acts.forEach((name,i) => el('act').add(new Option(i===6 ? name : 'Акт '+name,i+1)));
for (const key of ['act','phase']) {
  el(key).onchange = e => profile.update({[key]:key==='act' ? Number(e.target.value) : e.target.value});
}
const specs = [
  ['life','Здоров’я на старті',1,1e8,1], ['reserve','Резерв здоров’я',0,1e8,1],
  ['resist','Фактичний опір вогню, %',-1000,99.99], ['regen','Відновлення/с без цілі',0,1e8],
  ['stacks','Полум’я після дії',1,10,1], ['rate','Активацій/с',0,1000],
  ['str','Сила',0,1e6,1], ['dex','Спритність',0,1e6,1],
  ['boss','Бос, здоров’я/с',0,1e8], ['pack','Група, здоров’я/с',0,1e8]
];
for (const [key,title,min,max,step='any'] of specs) {
  const label = document.createElement('label');
  label.textContent = title;
  const input = document.createElement('input');
  Object.assign(input,{id:key,type:'number',min,max,step});
  input.oninput = () => {
    if (!input.validity.valid) {
      put('status','Виправ виділене поле');
      document.querySelector('article').classList.add('invalid');
      return;
    }
    const p = profile.get();
    const value = input.value === '' ? null : input.valueAsNumber;
    profile.update({defence:{...p.defence,[key]:value,label:'Прогноз виживання'}});
    render(profile.get());
  };
  label.append(input);
  el(['boss','pack'].includes(key) ? 'extra':'inputs').append(label);
}
function row(id,values,net) {
  const tr = el(id).insertRow();
  values.forEach(v => { tr.insertCell().textContent = typeof v==='string' ? v : fmt(v); });
  if (net != null) tr.cells[id==='compare'?3:2].className = net < 0 ? 'bad':'good';
}
function render(p) {
  const t = p.totals, d = p.defence;
  const fallback = {...t,stacks:p.mechanics.stacks,rate:p.mechanics.usesPerSecond};
  const x = {};
  document.querySelector('article').classList.remove('invalid');
  for (const [key,,min,max,step] of specs) {
    const valid = n => Number.isFinite(n) && n>=min && n<=max && (!step || Number.isInteger(n));
    const base = valid(fallback[key]) ? fallback[key] : null;
    const manual = valid(d[key]) ? d[key] : null;
    x[key] = manual ?? base;
    const field = el(key);
    if (field.valueAsNumber !== manual && (field.value || manual != null || field.validity.badInput)) field.value = manual ?? '';
    field.placeholder = base == null ? 'Введи' : fmt(base)+' · профіль';
  }
  // Лише пара 0/0 від 02 позначає звичайну атаку. Ручне n залишається в межах 1–10.
  const normal = fallback.stacks === 0 && fallback.rate === 0 && x.rate === 0 && x.stacks == null;
  if (normal) {
    x.stacks = 0;
    el('stacks').placeholder = '0 · профіль';
  }
  el('act').value = p.act;
  el('phase').value = p.phase;
  put('guide',tips[p.act-1] + ' ' + ({
    before:'Зараз без кроку втрати від нього нульові. Нижче прогноз переходу.',
    transition:'Спочатку перевір одну дію з нуля, потім модель серії.',
    after:'Звір накопичення та частоту завершених дій із записом.'
  })[p.phase]);
  put('summary','Броня '+fmt(t.armour)+' · опір без обмеження '+fmt(t.fireRes)+'% · зброя '+(p.equipment.label || '—'));
  put('mode',p.saved ? 'ЖЕРТВА ОРО (ORO’S SACRIFICE) · ПРОГНОЗ':'ПРОФІЛЬ НЕ ЗБЕРЕЖЕНО');
  const gates = [['Рівень',p.level,54],['Сила',x.str,62],['Спритність',x.dex,44]];
  el('gates').replaceChildren();
  for (const [name,val,min] of gates) {
    const tag = document.createElement('span');
    tag.textContent = name+' '+fmt(val)+' / '+min;
    tag.className = val == null ? '' : val >= min ? 'good':'bad';
    el('gates').append(tag);
  }
  const a = estimate(x);
  const missing = specs.slice(0,8).filter(([k])=>x[k]==null).map(([,title])=>title.toLowerCase());
  const status = normal ? 'Звичайна атака · самопошкодження від кроку 0' :
    gates.some(([,v,m])=>v!=null && v<m) ? 'Бракує вимог меча' :
    a.margin != null && a.margin<=0 ? 'Пік вичерпує запас' :
    a.net != null && a.net<0 ? 'Без цілі баланс від’ємний' :
    missing.length ? 'Потрібні дані' : !x.rate ? 'Темп не перевірено' :
    'Умови моделі виконано';
  put('status',status);
  put('advice',normal ? 'Вимоги вище стосуються меча. Для прогнозу переходу передай варіант Оро з механік або введи полум’я й темп.' :
    (missing.length ? 'Уточни '+missing.join(', ')+'. ' : '')+
    'Перевір наявність меча та дані після заміни. Резерв задай явно, навіть якщо це 0.');
  el('metrics').replaceChildren();
  for(const [title,value] of [['Пік за дію',a.peak],['Втрати/с',a.loss],['Понад резерв',a.margin]]) {
    const box = document.createElement('div'), num = document.createElement('strong');
    num.textContent = fmt(value);
    box.append(num,title);
    el('metrics').append(box);
  }
  const burst = x.resist == null ? null : 24 * (100-x.resist);
  put('cost',normal ? 'Відновлення після кроку не потрібне. Межа активацій не застосовується.' :
    'До захисту за дію '+fmt(a.raw)+' · перші три з нуля без скидання й відновлення — 2400 до захисту, '+fmt(burst)+' після. '+
    (x.stacks>3?'Понад 3 — лише альтернативна гіпотеза.':''));
  el('scenarios').replaceChildren();
  for(const [title,bonus] of [['Бос',x.boss],['Група',x.pack],['Без цілі',0]]) {
    const b = estimate(x,bonus ?? 0);
    row('scenarios',[title,b.recovery,b.net,b.limit,fmt(b.pause)+' с'],b.net);
  }
  const needed = a.margin == null ? null : Math.max(0,Math.floor(-a.margin)+1);
  put('needs','Дефіцит здоров’я для піку з резервом — '+fmt(needed)+'. Дефіцит без цілі за секунду — '+
    fmt(a.net==null ? null : Math.max(0,-a.net))+'. Броню не зараховано проти вогню.');
  el('compare').replaceChildren();
  for(const [title,change] of [['Обраний темп',{}],['Пів темпу',{rate:x.rate==null?null:x.rate/2}],['Після скидання',{stacks:1}],['Межа EN',{stacks:3}],['Четверта RU',{stacks:4}]]) {
    const b = estimate({...x,...change});
    row('compare',[title,b.peak,b.loss,b.net],b.net);
  }
}
render(profile.get());
let off = profile.subscribe(render);
window.addEventListener('pagehide',()=>off());
window.addEventListener('pageshow',e=>{
  if(e.persisted){ render(profile.get()); off = profile.subscribe(render); }
});
