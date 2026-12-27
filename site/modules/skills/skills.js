(() => {
  const profile = window.OroProfile;
  const el = id => document.getElementById(id);
  const put = (id, value) => { el(id).textContent = value; };
  const acts = ['I','II','III','IV','V','VI','Ендгейм'];
  const phases = {before:'До Оро', transition:'Перехід', after:'Після Оро'};
  const goals = [19,32,47,54,60,65,100];
  const tips = [
    'Спершу виріж основну атаку. Другим каменем відкрий стійку для груп.',
    'Додай стихійну підтримку. Якщо мани бракує, збережи нижчий рівень атаки.',
    'Для груп перевір ширшу область. На босі порівняй витрати без неї.',
    'На рівні 54 перевір меч і запас відновлення. Поки бракує вимог, збережи стару зв’язку.',
    'За однакової цілі порівняй час зачистки і найнижчий залишок здоров’я до та після заміни.',
    'Перевір рідкісні цілі без сусідніх ворогів. Поверни стару зброю при нестачі відновлення.',
    'Порівняй область і швидкість в одному бюджеті гнізд. Запиши завершені активації за секунду.'
  ];
  // Рівень героя, сила й спритність кожна, мана, % базової атаки.
  const levels = [[1,4,4,65],
    [3,7,5,71],
    [6,9,6,79],
    [10,13,7,86],
    [14,17,8,93],
    [18,20,9,100],
    [22,24,10,106],
    [26,28,11,113],
    [31,32,12,119],
    [36,37,14,124],
    [41,41,15,131],
    [46,46,17,137],
    [52,51,18,144],
    [58,57,20,151],
    [64,62,22,159],
    [66,64,24,167],
    [72,70,26,175],
    [78,75,28,184],
    [84,80,30,193],
    [90,86,33,203]];
  const names = ['Заряженный разрез (Charged Slash)','Адский шаг (Infernal Step)'];
  const setup = 'Окровавленный клинок (Bloodied Blade)';
  const gems = {
    lightning:['Власть молний (Lightning Attunement)','I · додає блискавку, послаблює вогонь і холод','M14 2 4 14h7l-1 8 10-13h-8Z'],
    fire:['Власть огня (Fire Attunement)','I · додає вогонь, послаблює холод і блискавку','M12 2C15 9 22 12 18 19Q12 25 6 19Q2 14 8 9L9 13Z'],
    element:['Стихийное оружие II (Elemental Armament II)','II · предмет 16 · більше стихійної шкоди атаки','M12 2 3 12 12 22 21 12Z M12 6v12M7 12h10'],
    area:['Увеличенная область II (Magnified Area II)','III · предмет 33 · більша область для груп','M12 2a10 10 0 1 0 .1 0 M12 7a5 5 0 1 0 .1 0'],
    speed:['Быстрые атаки II (Rapid Attacks II)','IV · предмет 45 · швидша атака, перевір темп витрат','M4 4l8 8-8 8M12 4l8 8-8 8']
  };
  function icon(key) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns,'svg');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('aria-hidden','true');
    const path = document.createElementNS(ns,'path');
    path.setAttribute('d',gems[key][2]);
    path.setAttribute('fill','none');
    path.setAttribute('stroke','currentColor');
    path.setAttribute('stroke-width','1.7');
    svg.append(path);
    return svg;
  }
  let act, phase, group, rank, selected, dirty = false;
  const oro = () => phase !== 'before';
  const order = () => [oro()?'fire':'lightning','element',...(group?['area','speed']:['speed','area'])];
  function plan(p, restore=false) {
    const s = p.skills;
    const saved = restore && Object.hasOwn(phases,s.planPhase) && names.includes(s.label);
    act = saved && Number.isInteger(s.planAct) && acts[s.planAct-1] ? s.planAct : p.act;
    phase = saved ? s.planPhase : p.phase;
    group = saved ? s.mode === 'group' : true;
    const target = act === p.act ? p.level : goals[act-1];
    rank = saved && !oro() && Number.isInteger(s.rank) && levels[s.rank-1] ? s.rank :
      levels.filter(([lv]) => lv <= target).length;
    selected = new Set(order().filter((key,i) => saved ?
      Array.isArray(s.supports) && s.supports.includes(gems[key][0]) :
      i === 0 || (key === 'element' && act >= 2)));
  }
  function options(id, entries, current, choose) {
    const parent = el(id);
    parent.replaceChildren();
    for (const [key,title] of entries) {
      const button = document.createElement('button');
      button.textContent = title;
      button.setAttribute('aria-pressed',key === current);
      button.onclick = () => {
        if (key === current) return;
        choose(key);
        dirty = true;
        render(profile.get());
        parent.querySelector('[aria-pressed=true]').focus();
      };
      parent.append(button);
    }
  }
  function links() {
    el('links').replaceChildren();
    order().forEach((key,i) => {
      const label = document.createElement('label');
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.checked = selected.has(key);
      box.onchange = () => {
        if (box.checked) selected.add(key);
        else selected.delete(key);
        dirty = true;
        check(profile.get());
      };
      const title = document.createElement('span');
      title.textContent = (i+1)+'. '+gems[key][0];
      const note = document.createElement('span');
      note.className = 'note';
      note.textContent = gems[key][1];
      title.append(note);
      label.append(box,icon(key),title);
      el('links').append(label);
    });
  }
  function check(p) {
    const [level,str] = oro() ? [54,62] : levels[rank-1];
    const dex = oro() ? 44 : str;
    const weapon = typeof p.equipment.label === 'string' ? p.equipment.label : '';
    put('actual', [acts[p.act-1], phases[p.phase], 'рів. '+p.level,
      'сила '+(p.totals.str ?? '?'), 'спритність '+(p.totals.dex ?? '?'),weapon || 'зброя невідома'].join(' · '));
    const warnings = [];
    if (act !== p.act || phase !== p.phase) warnings.push('Перегляд іншого етапу.');
    if (p.level < level) warnings.push('Потрібен рівень '+level+'.');
    for (const [attr,label,min] of [['str','Сила',str],['dex','Спритність',dex]]) {
      const value = p.totals[attr];
      if (value == null) warnings.push(label+' невідома.');
      else if (value < min) warnings.push(label+' — бракує '+(min-value)+' за частковою сумою.');
    }
    if (oro() && !/Жертва Оро|Oro['’]s Sacrifice/i.test(weapon)) warnings.push('Оро не підтверджено в спорядженні.');
    if (!oro()) warnings.push('Звір один меч і його власні вимоги.');
    if (selected.has('speed') && oro()) warnings.push('Прискорення може збільшити самопошкодження за секунду.');
    if (oro()) warnings.push('Потрібна перевірка захисту й відновлення у 06.');
    put('check',warnings.join(' '));
    el('apply').disabled = !dirty && p.skills.label === names[+oro()] && p.skills.planPhase === phase;
    put('saved',(p.saved ? '' : 'Пам’ять браузера недоступна. ')+
      (dirty?'Перегляд не збережено. ':'')+'У профілі — '+(p.skills.label || 'ще не вибрано')+
      (Array.isArray(p.skills.supports)?' · підтримок '+p.skills.supports.length:''));
  }
  function render(p) {
    options('acts',acts.map((a,i)=>[i+1,i===6?a:'Акт '+a]),act,a=>{
      act=a;
      phase=a<4?'before':a===4?'transition':'after';
      plan({...p,act:a,phase,level:goals[a-1]});
    });
    options('phases',Object.entries(phases),phase,f=>{
      phase=f;
      plan({...p,act,phase,level:act===p.act?p.level:goals[act-1]});
    });
    options('modes',[[true,'Група'],[false,'Бос']],group,g=>{group=g;});
    put('tip','Орієнтир · рівень '+goals[act-1]+'. '+tips[act-1]);
    put('source',oro()?'УМІННЯ ЗБРОЇ · 13':'КАМІНЬ · РАНГ I');
    el('badge').replaceChildren(icon(order()[0]));
    put('name',names[+oro()]);
    el('gem').hidden=oro();
    el('rank').value=rank;
    const [lv,attr,mana,damage]=levels[rank-1];
    put('get',oro()?'Жертва Оро (Oro’s Sacrifice) · дворучний меч. Потрібні рівень 54, сила 62, спритність 44. Перенеси стихійну підтримку й заміни блискавку вогнем.':
      'Один одно- або дворучний меч. Виріж із «Неогранённый камень умения» (Uncut Skill Gem) від рівня 1. Підвищуй за наявності каменя потрібного рівня.');
    put('stats',oro()?'149% базової шкоди · 49% базової швидкості · 0 мани. Кожне використання додає полум’я, потім завдає 400 × кількість накопичень до захисту.':
      'Герой від рівня '+lv+' · сила і спритність по '+attr+' · '+damage+'% базової шкоди · '+(group?60:115)+'% швидкості · '+mana+' мани без підтримок.');
    links();
    let sequence = group ?
      setup+' рів. 1 з другого каменя уміння (рів. 1, сила й спритність по 4). Утримуй після ударів до стійки → основний розріз у групу → відійди. Оберт і ланцюгові снаряди не накладають шок.' :
      'Підійди у вікно між атаками → базовий розріз без стійки → ухилися. Повторюй за запасом мани. Не закладай гарантований шок.';
    if (oro()) sequence = (phase==='transition'?'Збережи попередню зброю. Після перевірки захисту почни з нуля накопичень. ':'')+
      (group?'Вибери край групи → одна серія → вийди зі скупчення. Не активуй у порожнечу.':
      'Дочекайся нерухомої цілі → одна серія → відійди під час відповіді. Рахуй фактичні влучання по босу.')+
      ' Перед повтором перевір залишок здоров’я, відновлення й лічильник. За нестачі запасу поверни попередню зв’язку.';
    put('sequence',sequence);
    put('cost',oro()?'Межа й таймер спірні. З нуля прогноз — 400 до захисту та 5 запланованих ударів. Частота активацій потребує виміру.':
      'За цикл без підтримок — '+(group?'9 + '+mana+' = '+(9+mana):mana)+' мани. '+(group?'Підготовка додає 0,5 с до часу атаки, швидкість 90% базової. Снаряди окремо не підсумовано.':'75% фізичної шкоди переходить у блискавку.'));
    check(p);
  }
  levels.forEach((_,i)=>el('rank').add(new Option(String(i+1),i+1)));
  el('rank').onchange=()=>{rank=Number(el('rank').value);dirty=true;render(profile.get());};
  el('apply').onclick=()=>{
    const p=profile.get();
    dirty=false;
    const next=profile.update({skills:{...p.skills,planAct:act,planPhase:phase,
      label:names[+oro()],rank:oro()?13:rank,mode:group?'group':'boss',
      setup:!oro() && group?setup:null,
      supports:order().filter(k=>selected.has(k)).map(k=>gems[k][0]),
      multiplier:oro()?1.49:levels[rank-1][3]/100,speedFactor:oro()?0.49:group?0.6:1.15}});
    check(next);
  };
  function restore(p) {
    dirty=false;
    plan(p,true);
    render(p);
  }
  el('reset').onclick=()=>restore(profile.get());
  restore(profile.get());
  const off=profile.subscribe(p=>dirty?check(p):restore(p));
  window.addEventListener('pagehide',off,{once:true});
})();
