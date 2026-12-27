const $ = s => document.querySelector(s);
const main = $('#main');
const pagesMode = /\/site\/(?:index\.html)?$/.test(location.pathname);
let catalog, generation = 0;
const pages = {
  guide: ['Як користуватися сайтом','Профіль, послідовність прокачки й перенесення даних між модулями.'],
  concept: ['Концепція','Цілі та критерії оцінювання білда.'],
  'archive-check': ['Архів дерева','Походження даних і перевірка стартового вузла.'],
  mechanics: ['Самопошкодження','Як пов’язані активація вміння та вхідна шкода.'],
  skill: ['Уміння','Умови активації та послідовність ударів.'],
  weapon: ['Зброя','Вимоги меча та властивості модифікаторів.'],
  defence: ['Виживання','Як оцінити втрати здоров’я й відновлення.'],
  tests: ['Ігрові перевірки','Сценарії, контроль та очікувані результати.'],
  build: ['Стан білда','Основа білда, параметри та перевірені механіки.','M16 2 27 7v9q0 8-11 14Q5 24 5 16V7ZM16 7l4 7-4 8-4-8Z'],
  decisions: ['Рішення','Вибір механік, альтернативи й відкриті питання.','M16 2v27M7 28h18M3 8l13-3 13 3M7 7l-5 12h10ZM25 7l-5 12h10ZM2 19q5 8 10 0m8 0q5 8 10 0'],
  todo: ['План роботи','Поточний етап, завдання та наступні перевірки.','M10 6h-5v23h22V6h-5M11 3h10v6H11ZM9 15l2 2 4-5m2 3h6M9 22l2 2 4-5m2 3h6'],
  history: ['Історія змін','Зміни в проєкті за датами.','M3 15a13 13 0 1 1 2 8M3 6v10h9M16 8v9l6 3']
};
function node(tag,text,cls) {
  const e=document.createElement(tag);
  if (text) e.textContent=text;
  if (cls) e.className=cls;
  return e;
}
function link(url,text,cls) {
  const a=node('a',text,cls);
  a.href=url;
  return a;
}
function docName(id) {
  return pages[id]?.[0] || 'Звіт за ' + id.slice(0,10) + (id.endsWith('.docx')?' (Word)':'');
}
function cards(container,ids) {
  for(const id of ids){
    if(!catalog.docs[id]) continue;
    const word=id.endsWith('.docx');
    const a=link((word?'/docs/':'#/docs/')+encodeURIComponent(id),null,'card');
    if(word) a.download=id;
    const path=pages[id]?.[2] || 'M6 2h13l7 7v21H6ZM19 2v8h7M11 16h10m-10 6h10';
    a.innerHTML='<svg aria-hidden="true" viewBox="0 0 32 32"><path d="'+path+'"/></svg>';
    a.append(node('h3',docName(id)),node('p',pages[id]?.[1] || (word?'Завантажити документ':'Читати звіт на сайті')));
    container.append(a);
  }
}
function inline(parent,text){
  const pattern=/\[([^\]]+)\]\(([^)]+)\)|\*\*(.+?)\*\*|\x60([^\x60]+)\x60/g;
  let pos=0;
  for(const m of text.matchAll(pattern)){
    parent.append(text.slice(pos,m.index));
    if(m[2]){
      const source=catalog.docs[decodeURIComponent(location.hash.slice(7))] || '';
      const target=new URL(m[2],location.origin+'/'+source);
      const local=Object.keys(catalog.docs).find(k=>target.origin===location.origin && '/'+catalog.docs[k]===target.pathname);
      if(/^https:\/\//.test(m[2])){
        const a=link(m[2],m[1]);a.rel='noopener noreferrer';a.target='_blank';parent.append(a);
      }else if(local) parent.append(link('#/docs/'+local,m[1]));
      else parent.append(m[1]+' ('+m[2]+')');
    }else parent.append(node(m[3]?'strong':'code',m[3]||m[4]));
    pos=m.index+m[0].length;
  }
  parent.append(text.slice(pos));
}
function markdown(box,text){
  let table;
  for(const line of text.split(/\r?\n/)){
    if(!line.trim()) continue;
    if(line.startsWith('|')){
      if(/^\|[-: |]+\|$/.test(line)) continue;
      if(!table){
        const div=node('div','','row');table=node('table');div.append(table);box.append(div);
      }
      const row=table.insertRow();
      for(const v of line.split('|').slice(1,-1)){
        const cell=node(row.rowIndex?'td':'th');inline(cell,v.trim());row.append(cell);
      }
    }else{
      table=null;
      const level=line.match(/^#{1,3} /)?.[0].length;
      const p=node(level?'h'+(level-1):'p');
      inline(p,line.slice(level||0).replace(/^- /,'• '));box.append(p);
    }
  }
}
async function show(){
  const ticket=++generation;
  const route=location.hash.slice(2);
  const mod=catalog.modules.find(m=>m.id===route);
  let id='';
  if(route.startsWith('docs/')){
    try{id=decodeURIComponent(route.slice(5))}catch{id=''}
  }
  document.title=(mod?.title || (id?docName(id):route==='docs'?'Матеріали':route==='profile'?'Профіль':'Огляд'))+' — Duelist Oro';
  $('#switcher').open=false;
  $('#switcher summary').textContent=mod?.title || 'Модулі';
  $('#switcher').classList.toggle('current',!!mod);
  $('#quick-dialog').close();
  for(const a of document.querySelectorAll('nav a')){
    if(a.hash==='#/'+route.split('/')[0]) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
  main.replaceChildren();window.scrollTo(0,0);
  if(mod){
    const frame=node('iframe');frame.src=mod.url;frame.title=mod.title;
    if(pagesMode) frame.addEventListener('load',()=>{
      for(const a of frame.contentDocument?.querySelectorAll('a[href^="/#/"]') || [])
        a.href=new URL(a.hash,location.href).href;
    });
    main.append(frame);
  }else if(route==='profile'){
    Character.mount(main,catalog.modules);
  }else if(route==='docs'){
    const library=node('section','','wrap library'), grid=node('div','','cards');
    library.append(link('#/','← Огляд'),node('h1','Матеріали білда'),grid);
    cards(grid,Object.keys(catalog.docs).sort((a,b)=>Number(b.startsWith('20'))-Number(a.startsWith('20'))));main.append(library);
  }else if(id && Object.hasOwn(catalog.docs,id) && !id.endsWith('.docx')){
    const article=node('article','','wrap article');
    article.append(link('#/docs','← Усі матеріали'));main.append(article);
    try {
      const response=await fetch(pagesMode?catalog.docs[id]:'/docs/'+encodeURIComponent(id));
      if(!response.ok) throw Error();
      const text=await response.text();
      if(ticket===generation) markdown(article,text);
    }catch{article.append(node('p','Не вдалося прочитати документ. Онови сторінку.'))}
  }else{
    main.append($('#home').content.cloneNode(true));
    const first=catalog.modules[0];
    const a=link(first?'#/'+first.id:'#/docs',first?.title || 'Матеріали білда','primary');
    a.append(node('span','→'));$('#actions').append(a);
    $('#actions').append(link('#/profile','Профіль персонажа','secondary'));
    Character.cards($('.cards'),catalog.modules);
  }
}
async function refresh(){
  try{
    const r=await fetch(pagesMode?'catalog.json':'/api/catalog');
    if(!r.ok) throw Error();
    const data=await r.json();
    $('#status').textContent=pagesMode?'GitHub Pages':'Локально';$('#status').classList.remove('off');
    if(JSON.stringify(data)===JSON.stringify(catalog))return;
    const old=catalog;
    catalog=data;
    $('#modules').replaceChildren(...data.modules.map(m=>link('#/'+m.id,m.title)));
    if(old && location.hash==='#/profile')Character.modules(data.modules);
    else if(!old || !main.querySelector('iframe') || !data.modules.some(m=>m.url===main.firstElementChild.getAttribute('src'))) show();
  }catch{
    $('#status').textContent='Немає зв’язку';$('#status').classList.add('off');
    if(!catalog) main.replaceChildren(node('p',pagesMode?'Не вдалося завантажити модулі. Онови сторінку.':'Запусти Start-Site.cmd у папці Duelist-Oro. Сторінка підключиться автоматично.','wrap library'));
  }
}
window.addEventListener('hashchange',()=>catalog && show());
document.addEventListener('click',e=>{if(!e.target.closest('#switcher summary'))$('#switcher').open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('#switcher').open=false});
window.addEventListener('blur',()=>{$('#switcher').open=false});
refresh();
if(!pagesMode)setInterval(()=>{if(!document.hidden)refresh()},10000);
