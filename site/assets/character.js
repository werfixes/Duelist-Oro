window.Character=(()=>{
  const profile=window.OroProfile;
  const stages=['Акт I','Акт II','Акт III','Акт IV','Акт V','Акт VI','Ендгейм'];
  const phases={before:'До Оро',transition:'Перехід',after:'З Оро'};
  const stats={str:'Сила',dex:'Спритність',int:'Інтелект',life:'Здоров’я',armour:'Броня',fireRes:'Опір вогню, %',regen:'Регенерація, од/с',damagePct:'Збільшення шкоди атак, %',speedPct:'Збільшення швидкості атак, %'};
  const ids={'passive-tree':'tree',skills:'skills',ascendancy:'ascendancy',equipment:'equipment',defence:'defence',mechanics:'mechanics'};
  const icons={
    tree:'M16 3 5 14l11 15 11-15ZM5 14h22M16 3v26M9 9l7 5 7-5M10 21l6-7 6 7',
    mechanics:'M5 26 25 6M21 6h5v5M6 7l19 19M8 19l5 5M19 24l5-5M6 13V6h7',
    ascendancy:'M4 9l7 6 5-10 5 10 7-6-4 15H8ZM8 20h16M9 28h14',
    skills:'M15 2Q21 8 19 15L25 10C34 29 14 35 6 24Q1 18 10 10L10 16Q16 11 15 2ZM12 27Q10 23 16 17Q23 24 19 28',
    equipment:'M11 4Q16 12 21 4L29 9 26 16 22 14 24 28H8L10 14 6 16 3 9ZM9 22h14M16 9v12',
    defence:'M16 2 28 7v8q0 9-12 15Q4 24 4 15V7ZM16 7v17M9 14h14'
  };
  const select=s=>document.querySelector(s);
  const el=(tag,cls,text)=>{const a=document.createElement(tag);a.className=cls||'';if(text!==undefined)a.textContent=text;return a};
  const fmt=n=>Number.isFinite(n)?n.toLocaleString('uk-UA',{maximumFractionDigits:2}):'—';
  const dialog=select('#quick-dialog');

  function cards(box,items){
    box.replaceChildren();
    for(const mod of items){
      const a=el('a','card');a.href='#/'+mod.id;
      a.innerHTML='<svg aria-hidden="true" viewBox="0 0 32 32"><path d="'+(icons[ids[mod.id]]||icons.tree)+'"/></svg>';
      a.append(el('h3','',mod.title),el('p','',mod.description));box.append(a);
    }
  }
  function field(box,key,label,options,min,max){
    const wrap=el('label','field',label),input=el(options?'select':'input');
    input.dataset.field=key;
    if(options)for(const [v,title] of Object.entries(options))input.add(new Option(title,v));
    else if(key==='name'){input.maxLength=40;input.type='text'}
    else{
      input.type='number';input.min=min;input.max=max;
      input.step=key.startsWith('base.')?'any':1;
      input.placeholder='—';
    }
    input.addEventListener('change',()=>{
      if(!input.checkValidity()){input.reportValidity();return}
      if(key.startsWith('base.')){
        const part=key.slice(5),base=profile.get().base;
        if(input.value==='')delete base[part];else base[part]=Number(input.value);
        profile.update({base});
      }else if(input.value.trim()){
        profile.update({[key]:key==='name'||key==='phase'?input.value:Number(input.value)});
      }
      sync(profile.get(),true);
    });
    wrap.append(input);box.append(wrap);
  }
  function controls(box){
    const group=el('div','fields');
    field(group,'name','Ім’я персонажа');
    field(group,'level','Рівень',null,1,100);
    field(group,'act','Етап',Object.fromEntries(stages.map((s,i)=>[i+1,s])));
    field(group,'phase','Зброя',phases);
    field(group,'quests','Нагороди з 12',null,0,12);
    field(group,'extra','Додаткові очки',null,0,3);
    const hint=el('p','budgetHint');
    const plan=el('button','plan','Підставити план акту');
    plan.onclick=()=>{
      const act=profile.get().act;
      profile.update({level:[19,32,47,54,60,65,100][act-1],quests:Math.min(12,act*2)});
    };
    box.append(group,hint,plan);
  }
  function modules(items){

    const box=select('#loadout');
    if(!box)return;
    box.replaceChildren();
    for(const m of items){
      const a=el('a','slot');a.href='#/'+m.id;
      a.append(el('span','',m.title),el('strong'),el('i','','↗'));a.dataset.part=ids[m.id]||m.id;box.append(a);
    }
    sync(profile.get());
  }
  function mount(main,items){
    const root=el('section','wrap character');
    root.innerHTML=`<div class="charHero"><div class="eyebrow">Дуэлянт (Duelist)</div>
      <h1>Профіль персонажа</h1><div id="saveNote"></div></div>
      <div class="charGrid"><section class="panel"><h2>Прогрес</h2><div id="fields"></div>
      <p class="sub">План підставить рівень і нагороди до кінця акту. Вибрані таланти залишаться без змін.</p></section>
      <section class="panel"><h2>Мій білд</h2><div id="loadout"></div><p class="sub" id="loadoutNote"></p></section></div>
      <section class="panel stats"><h2>Характеристики</h2>
      <p class="sub">У «Базу» введи лише значення без внесків трьох сусідніх стовпців. Прочерк означає брак даних. Сума враховує тільки відомі доданки, без умовних ефектів і множників.</p>
      <div class="tableWrap"><table><thead><tr><th>Параметр</th><th>База</th><th>Дерево</th><th>Сходження</th><th>Спорядження</th><th>Сума</th></tr></thead><tbody></tbody></table></div>
      <div id="requirements"></div></section>`;
    main.append(root);
    controls(select('#fields'));
    for(const [key,label] of Object.entries(stats)){
      const row=root.querySelector('tbody').insertRow();
      row.dataset.stat=key;row.insertCell().textContent=label;
      const cell=row.insertCell();
      field(cell,'base.'+key,'',null,['fireRes','damagePct','speedPct'].includes(key)?-9999:0,999999);
      cell.querySelector('input').setAttribute('aria-label','База — '+label);
      for(let i=0;i<4;i++)row.insertCell();
    }
    modules(items);
  }
  function sync(p,force=false){
    const quick=select('.quick');
    quick.textContent='Рів. '+p.level+'  ·  '+stages[p.act-1];
    quick.title=p.name+' — '+phases[p.phase]+' · Змінити';
    for(const input of document.querySelectorAll('[data-field]')){
      if(!force && input===document.activeElement)continue;
      const key=input.dataset.field;
      input.value=(key.startsWith('base.')?p.base[key.slice(5)]:p[key])??'';
    }
    const done=p.tree.done||0;
    for(const hint of document.querySelectorAll('.budgetHint')){
      hint.textContent='Очки дерева  '+done+' / '+p.points+'   ·   '+(done>p.points?'Понад бюджет '+(done-p.points):'Вільно '+(p.points-done));
      hint.classList.toggle('warn',done>p.points);
    }
    if(!select('#loadout'))return;
    select('#saveNote').textContent=p.saved?'Зберігається в цьому браузері':'Сховище недоступне. Зміни лише до закриття вкладки.';
    for(const a of document.querySelectorAll('.slot')){
      const k=a.dataset.part;
      a.querySelector('strong').textContent=k==='tree'?done+' / '+p.points:p[k]?.label||'Налаштувати';
    }
    const notes=[];
    if(p.skills.planAct && (p.skills.planAct!==p.act||p.skills.planPhase!==p.phase))
      notes.push('Здібності збережено для іншого етапу. Перевір вибір у модулі.');
    if(p.phase==='after' && p.level<54)notes.push('До рівня 54 меч недоступний за базовими вимогами.');
    if(done && !p.tree.stats)notes.push('Відкрий дерево, щоб звірити бонуси старого маршруту.');
    select('#loadoutNote').textContent=notes.join(' ');
    for(const row of document.querySelectorAll('[data-stat]')){
      const k=row.dataset.stat;
      [p.tree.stats,p.ascendancy.stats,p.equipment.stats,p.totals].forEach((s,i)=>row.cells[2+i].textContent=fmt(s?.[k]));
    }
    const req=select('#requirements');
    req.replaceChildren(el('h3','','Жертва Оро (Oro’s Sacrifice)'));
    const available = key => {
      const bonus=p.equipment.slots?.weapon?.[key];
      const total=p.totals[key];
      return total!=null && Number.isFinite(bonus) ? total-bonus : total;
    };
    for(const [label,val,min] of [['Рівень',p.level,54],['Сила',available('str'),62],['Спритність',available('dex'),44]]){
      req.append(el('span',val==null?'unknown':val>=min?'met':'warn',label+'  '+fmt(val)+' / '+min));
    }
    req.append(el('p','sub','Тут сила й спритність показані без поточної зброї. Перед переходом звір параметри в грі, опір вогню й відновлення. Фазу вибирай вручну.'));
  }
  controls(select('#quick-fields'));
  select('.quick').onclick=()=>{sync(profile.get(),true);dialog.showModal()};
  select('.close').onclick=()=>dialog.close();
  dialog.querySelector('a').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{if(e.target===dialog){
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
  }});
  profile.subscribe(sync);sync(profile.get());
  return {mount,modules,cards};
})();
