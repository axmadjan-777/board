import { start, request } from './cloud.js?v=aea51e0b32a2';
await start();
import { stages as trackerStages, groups as trackerGroups, submitted, active } from './stages.js?v=aea51e0b32a2';
const stages=Object.fromEntries(Object.entries(trackerStages).filter(([key])=>key!=='SKIP'));
const groups=trackerGroups.map(group=>group.filter(key=>Object.hasOwn(stages,key)));

const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));
const paths = {
  board: 'M3 4h18v16H3z M9 4v16 M15 4v16',
  list: 'M8 5h13M8 12h13M8 19h13M3 5h.2M3 12h.2M3 19h.2',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
  refresh: 'M20 10a8.3 8.3 0 0 0-14-4L3 9m0-6v6h6M4 14a8.3 8.3 0 0 0 14 4l3-3m0 6v-6h-6',
  saved: 'M6 19a5 5 0 0 1-1.6-9.7A7.5 7.5 0 0 1 19 9a5.1 5.1 0 0 1-1 10M8 15l3 3 5-6',
  warning: 'M12 3 2 21h20L12 3z M12 10v4m0 3v.2',
  logout: 'M10 4H4v16h6M9 12h12m-5-5 5 5-5 5',
  filter: 'M3 5h18M6 12h12M9 19h6',
  user: 'M15 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M3 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1M18 4a4 4 0 0 1 0 7m1 3a5 5 0 0 1 3 5v1',
  sort: 'M7 3v18M3 7l4-4 4 4m6 14V3m-4 14 4 4 4-4',
  chevron: 'M6 9l6 6 6-6',
  close: 'M5 5l14 14M5 19 19 5',
  arrow: 'M5 19 19 5M6 5h13v13',
  mail: 'M2 5h20v14H2zM2 6l10 8L22 6',
  pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  more: 'M5 12h.2M12 12h.2M19 12h.2',
  move: 'M4 5v6a4 4 0 0 0 4 4h12m-5-5 5 5-5 5',
  calendar: 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2M7 3v4M17 3v4M3 10h18',
  expand: 'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
  Evaluated: 'M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z',
  Applied: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
  Responded: 'M6 18l-3 3V6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H6M7 8h10M7 13h6',
  Assessment: 'M8 5H5v16h14V5h-3M8 3h8v4H8zM9 14l2 2 4-5',
  Interview: 'M3 6h12v12H3zM15 10l6-4v12l-6-4',
  Offer: 'M8 7V3h8v4M3 7h18v13H3zM3 11q9 5 18 0M12 12v3',
  Hired: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M8 12l3 3 5-6',
  Rejected: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 9l6 6m-6 0 6-6',
  money: 'M3.5 5.5h17A1.5 1.5 0 0 1 22 7v10a1.5 1.5 0 0 1-1.5 1.5h-17A1.5 1.5 0 0 1 2 17V7a1.5 1.5 0 0 1 1.5-1.5ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM5.5 12h.2M18.3 12h.2',
  Discarded: 'M3 4h18v4H3zM5 8v12h14V8m-9 5h4',
};
function icon(name, size = 16) {
  return '<svg class="icon" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(name==='more'?3.6:1.85)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[name]+'"/></svg>';
}
for (const el of $$('[data-icon]')) el.innerHTML = icon(el.dataset.icon);
for (const [value, label] of Object.entries(stages)) $('#stage').add(new Option(label, value));

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
function link(href, content, title, cls='') {
  if (!/^https?:\/\//i.test(href)) return content;
  return '<a class="'+cls+'" href="'+esc(href)+'" title="'+esc(title)+'" aria-label="'+esc(title)+'" draggable="false" target="_blank" rel="noopener noreferrer">'+content+'</a>';
}
const main = $('main');
const dialog = $('#move');
let jobs = [], today = '', view = 'board', scope = 'all';
let dragging, pending, saving, lastUndo, timer, version = '', serial = 0;
const date = d => /^\d{4}-\d{2}-\d{2}$/.test(d) ? d.slice(8)+'.'+d.slice(5,7)+(today.slice(0,4)!==d.slice(0,4) ? '.'+d.slice(2,4):'') : '';
const age = j => j.applied ? Math.floor((Date.parse(today)-Date.parse(j.applied))/86400000) : -1;
const scopes = {
  all: ['Все', () => true],
  sent: ['Отклики', j => j.sent],
  working: ['В работе', j => active.includes(j.status)],
  waiting: ['Без ответа 7+ дней', j => j.status === 'Applied' && age(j) >= 7],
};
function readScope() {
  const key = location.hash.slice(1);
  return Object.hasOwn(scopes,key) ? key : 'all';
}
scope=readScope();
$('.skip').onclick=e=>{
  e.preventDefault();
  main.focus({preventScroll:true});
};
window.addEventListener('hashchange',()=>reset(readScope()));
for (const [key,[label]] of Object.entries(scopes)) {
  const button=document.createElement('button');
  button.dataset.scope=key;
  button.innerHTML=(key==='waiting'?'<span class="long">'+label+'</span><span class="short">Жду 7+ дней</span>':label)+'<span class="total"></span>';
  $('#scopes').append(button);
}
function contactFilter(j) {
  const filter = $('#contact').value;
  if (!filter) return true;
  if (filter === 'with') return !!j.people.length;
  if (filter === 'none') return !j.people.length;
  return j.people.some(p => {
    if (filter === 'email') return addresses(p).length>0;
    if (filter === 'accepted') return p.status.startsWith('accepted');
    if (filter === 'wrote') return p.message === 'sent';
    if (filter === 'unwritten') return p.message === 'not_sent' || (p.status === 'accepted' && !p.message);
    return p.status === filter;
  });
}
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/ё/g,'е');
function matches(j, terms) {
  if (!terms.length) return true;
  const text = norm(['#'+j.id,j.company,j.role,j.topic,j.summary,j.place,j.outcome,stages[j.status],...j.people.flatMap(p=>[p.name,p.title,p.email])].join(' '));
  return terms.every(t=>text.includes(t));
}
function sorted(data) {
  const sort = $('#sort').value;
  const order = Object.keys(stages);
  const recent = (a,b) => b.event.localeCompare(a.event) || b.id-a.id;
  const comparisons = {
    recent, old: (a,b) => recent(b,a),
    company: (a,b) => a.company.localeCompare(b.company,'ru'),
    score: (a,b) => (b.score??-1)-(a.score??-1),
    status: (a,b) => order.indexOf(a.status)-order.indexOf(b.status),
  };
  const rows = data.sort((a,b)=>comparisons[sort](a,b) || recent(a,b));
  if (['recent','old','status'].includes(sort)) {
    for (const job of [...rows]) {
      if (!job.after || job.status !== 'Applied') continue;
      const before = rows.findIndex(j=>j.id===job.after && j.status===job.status && j.event===job.event);
      const idx = rows.indexOf(job);
      if (before>=0 && (sort==='old' ? idx<before : idx>before)) {
        rows.splice(idx,1);
        rows.splice(before,0,job);
      }
    }
  }
  return rows;
}
function statusControl(j, full) {
  const removable=location.origin==='https://axmadjan-777.github.io';
  const options = Object.entries(stages).map(([v,label])=>'<option value="'+v+'" '+(v===j.status?'selected':'')+'>'+label+'</option>').join('');
  return '<label title="Сменить статус · №'+j.id+'" class="state '+(full?'badge':'dots')+'">'+
    (full?icon(j.status,14)+stages[j.status]+icon('chevron',13):icon('more',18))+
    '<select data-move="'+j.id+'" aria-label="Сменить статус'+(removable?' или удалить вакансию':'')+' · '+esc(j.company)+' №'+j.id+'">'+options+
    (removable ? '<hr><option value="remove">Удалить…</option>' : '')+'</select></label>';
}
function addresses(p) {
  // Some vacancy notices put the contact's address in the title.
  const source = p.email?.trim() || p.title || '';
  const found = source.match(/[a-z0-9._%+'-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+/gi) || [];
  return (p.email || found.length===1) ? found : [];
}

function contactRows(people) {
  // Only fold a separate email entry into a uniquely identified person on this card.
  const key = p => p.name.trim().normalize('NFC').toLowerCase().replace(/\s+/g,' ');
  const profiles = new Map();
  for (const p of people) {
    if (!p.url || p.status==='email' || !key(p).includes(' ')) continue;
    const name=key(p);
    profiles.set(name,profiles.has(name) ? null : p);
  }
  const rows=new Map();
  for (const p of people) {
    const emails=addresses(p);
    const match=(!p.url || p.status==='email') && emails.length && profiles.get(key(p));
    const owner=match || p;
    if (!rows.has(owner)) rows.set(owner,{person:owner, emails:new Map(), threads:new Set()});
    const row=rows.get(owner);
    for (const address of emails) row.emails.set(address.toLowerCase(),address);
    if (p.thread) row.threads.add(p.thread);
  }
  return [...rows.values()];
}

function emailLink(address) {
  const href=address.split('@').map(encodeURIComponent).join('@');
  return '<a class="address" href="mailto:'+esc(href)+'" draggable="false">'+
    icon('mail',13)+'<span dir="ltr">'+esc(address)+'</span></a>';
}

function contact({person:p,emails,threads}) {
  const telegram = /^https?:\/\/t\.me\//.test(p.url);
  const labels = {
    unknown:'Не проверено', pending: telegram ? 'Ожидание' : 'Жду принятия', no_pending:'Нет инвайта',
    not_sent:'Не приглашал', accepted:'В контактах', accepted_messaged:'Переписка', email:'',
  };
  const cls = p.status==='pending' ? (telegram ? 'telegram-pending' : 'pending')
    : p.message==='sent' ? 'sent' : p.message==='not_sent' ? 'unwritten' : p.status;
  const label = cls==='sent' ? 'Написал об отклике' : cls==='unwritten' ? 'Об отклике не писал' : labels[p.status] ?? labels.unknown;
  const hint = [p.title,p.context,p.since && 'В контактах с '+date(p.since),p.note,p.description].filter(Boolean).join(' · ');
  const name = emails.has(p.name.trim().toLowerCase()) ? '' : esc(p.name)+(p.lookup ? ' (поиск)' : '');
  const glyph = telegram ? '<b aria-hidden="true" class="channel tg">'+icon('arrow',10)+'</b>' :
    '<svg class="channel" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">'+
    '<circle cx="4" cy="4" r="1.25"/><path d="M3 6h2v7H3zM7 6h2v1c1.7-2 5-1.6 5 2.2V13h-2.2V9.5c0-2.3-2.6-2.3-2.6 0V13H7z"/></svg>';
  const platform=telegram ? 'Telegram' : p.lookup ? 'Поиск в LinkedIn' : 'LinkedIn';
  const profile=p.url && p.status!=='email'
    ? link(p.url,glyph+(emails.size ? '' : '<span>'+name+'</span>'),platform+' · '+p.name+(p.lookup?' (поиск)':''),'profile') : '';
  const thread=[...threads].map(url=>link(url,icon('Responded',15),'Переписка · '+p.name,'mini')).join('');
  const who = (emails.size || !profile ? name : profile) + (!emails.size ? thread : '');
  const status=label ? '<span class="connection '+esc(cls)+'">'+esc(label)+'</span>' : '';
  const routes=emails.size ? '<div class="routes">'+profile+[...emails.values()].map(emailLink).join('')+thread+'</div>' : '';
  return '<div class="person" title="'+esc(hint)+'">'+
    (who ? '<span class="who">'+who+'</span>' : '')+
    status+routes+'</div>';
}

function contacts(j, detailed=false) {
  if (!j.people.length) return detailed ? '<span class="muted">—</span>' : '';
  const rows=contactRows(j.people);
  if (detailed || rows.length<=2 || $('#search').value.trim() || $('#contact').value) {
    return '<div class="people">'+rows.map(contact).join('')+'</div>';
  }
  const extra=rows.length-2;
  return '<div class="people">'+rows.slice(0,2).map(contact).join('')+
    '<details><summary>'+icon('chevron',14)+'<span>Ещё '+extra+' '+(extra===1?'контакт':extra<5?'контакта':'контактов')+
    '</span><span>Свернуть</span></summary>'+rows.slice(2).map(contact).join('')+'</details></div>';
}
function pay(j) {
  const parts = [];
  for (const [s,label] of [[j.range,'Вилка'],[j.ask,'В анкете']]) {
    if (!s) continue;
    const currency = {USD:'$',EUR:'€',CAD:'CA$'}[s.currency] || s.currency+' ';
    const period = {month:'мес.',year:'год',hour:'ч'}[s.period];
    const n = num => num.toLocaleString('ru-RU');
    parts.push('<span class="pay">'+icon('money',14)+'<span>'+label+' '+esc(currency+n(s.amount)+(s.max?'–'+n(s.max):'')+'/'+period)+(s.note?' '+esc(s.note):'')+'</span></span>');
  }
  return parts.join('');
}
function company(j) {
  const text=esc(j.company);
  const name = j.job ? link(j.job,text.replace(/\S+$/,last=>'<span class="org-end">'+last+'&nbsp;'+icon('arrow',12)+'</span>'),'Открыть вакансию · '+j.company,'org') : text;
  return '<div class="company"><strong>'+name+'</strong></div>';
}
function ageTag(j) {
  if (j.status!=='Applied' || age(j)<1) return '';
  const days = age(j);
  return '<span class="wait '+(days>=7?'late':'')+'">'+(days===1?'Вчера':days+' дн.')+'</span>';
}
function eventDate(j) {
  const caption = j.status==='Evaluated' ? 'Оценка' : j.status==='Applied' ? 'Отклик' : stages[j.status];
  const sent = j.applied && j.status!=='Applied' && j.event;
  return '<time title="'+caption+' '+esc(j.event)+'">'+(sent ? date(j.applied)+' → ' : '')+date(j.event||j.applied)+'</time>';
}
const mail = j => j.mail && !j.people.some(p=>p.thread===j.mail)
  ? link(j.mail,icon('mail',15),'Переписка · '+j.company,'mini') : '';
const place = j => j.place && !j.company.includes(j.place) ? '<span class="place">'+icon('pin',13)+esc(j.place)+'</span>' : '';
const score = j => j.score != null ? '<span class="score '+(j.score>=4?'good':'')+'">'+j.score.toFixed(1)+'<span>/5</span></span>' : '';
const outcome = j => j.outcome ? '<div class="outcome">'+icon('move',13)+esc(j.outcome)+'</div>' : '';
function card(j) {
  const timeline = j.applied && j.status!=='Applied' && j.event;
  const meta = place(j)+score(j)+ageTag(j)+pay(j)+
    (timeline ? '<span class="timeline">'+icon('calendar',14)+eventDate(j)+mail(j)+'</span>' : '');
  return '<article draggable="true" data-id="'+j.id+'" aria-label="'+esc(j.company)+' · '+esc(j.role)+'">'+
    '<div class="headline">'+company(j)+(timeline?'':mail(j)+eventDate(j))+statusControl(j,false)+'</div>'+
    '<div class="job">'+esc(j.role)+'</div>'+
    (j.topic ? '<div class="topic" title="'+esc(j.summary)+'">'+esc(j.topic)+'</div>' : '')+
    (meta ? '<div class="meta">'+meta+'</div>' : '')+
    outcome(j)+contacts(j)+'</article>';
}
function lane(status, rows, available=rows.length) {
  const n = rows.length;
  const active = $('#stage').value===status;
  const caption = active ? 'Показать все статусы' : 'Показать только «'+stages[status]+'»';
  return '<section data-stage="'+status+'" class="lane '+(n?'':'vacant')+'">'+
    '<h2><button data-focus="'+status+'" aria-pressed="'+active+'" '+(available?'title="'+caption+'"':'disabled')+'>'+icon(status,18)+stages[status]+
    '<span class="count">'+available+'</span><span class="zoom">'+icon(active?'close':'expand',15)+'</span></button></h2>'+
    (n?'<div class="cards">'+rows.map(card).join('')+'</div>':'')+'</section>';
}
function board(rows,filtered,others) {
  const buckets = Object.create(null);
  for (const j of rows) (buckets[j.status] ??= []).push(j);
  const all=Object.keys(stages);
  const visible=all.filter(s=>buckets[s]);
  // Use spare columns for results without losing any of the drop targets.
  if ((filtered || !buckets.Evaluated) && visible.length<=4) {
    const sizes=visible.map(s=>(visible.length<4 && buckets[s].length>rows.length*.62)?'2fr':'1fr');
    const dock=all.filter(s=>!buckets[s]).map(s=>lane(s,[],others.filter(j=>j.status===s).length)).join('');
    return '<div class="focused"><div class="results" style="--widths:'+sizes.join(' ')+'">'+
      visible.map(s=>lane(s,buckets[s])).join('')+'</div><div class="dock">'+dock+'</div></div>';
  }
  const columns=buckets.Evaluated ? groups : [groups[1],groups[2],[...groups[3],'Evaluated']];
  return '<div class="board">'+columns.map(group=>'<div class="column">'+group.map(s=>lane(s,buckets[s]||[])).join('')+'</div>').join('')+'</div>';
}
function list(rows) {
  return '<div class="table-wrap"><table><thead><tr>'+['Компания','Роль и задачи','Статус','Отклик → этап','Контакты','Балл'].map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+
    rows.map(j=>'<tr data-id="'+j.id+'" data-stage="'+j.status+'">'+
      '<td>'+company(j)+'<div class="line">'+place(j)+mail(j)+pay(j)+'</div></td>'+
      '<td><div class="job">'+esc(j.role)+'</div><div class="topic" title="'+esc(j.summary)+'">'+esc(j.topic)+'</div>'+outcome(j)+'</td>'+
      '<td>'+statusControl(j,true)+'</td><td>'+(j.status==='Evaluated'?'Оценка ':'')+eventDate(j)+ageTag(j)+'</td>'+
      '<td>'+contacts(j,true)+'</td><td>'+(score(j)||'<span class="muted">—</span>')+'</td></tr>').join('')+'</tbody></table></div>';
}

// A filtered stage can fill several columns. Its cards occupy one grid row
// per pixel of actual height, plus a gutter, in the original sorted order.
function fitCard(card,height) {
  card.style.gridRowEnd='span '+(Math.ceil(height)+10);
}
const cardSizes=new ResizeObserver(entries=>{
  for (const {target,borderBoxSize} of entries) fitCard(target,borderBoxSize[0].blockSize);
});
function render(keep=false) {
  cardSizes.disconnect();
  const pos = new Map(keep ? $$('.cards').map(el=>[el.parentElement.dataset.stage,el.scrollTop]) : []);
  const scroll = keep ? ['main','.table-wrap','.results','.dock'].map(selector=>{
    const el=$(selector);
    return [selector,el?.scrollLeft || 0,el?.scrollTop || 0];
  }) : [];
  const expanded=keep ? $$('article details[open]').map(el=>el.closest('article').dataset.id) : [];
  const {focus,move}=document.activeElement.dataset;
  const stage = $('#stage').value;
  const terms = norm($('#search').value.trim()).split(/\s+/).filter(Boolean);
  const matched = jobs.filter(j=>contactFilter(j) && matches(j,terms));
  const filtered = matched.filter(j=>!stage || j.status===stage);
  const rows = sorted(filtered.filter(scopes[scope][1]));
  for (const button of $$('[data-view]')) button.setAttribute('aria-pressed',String(button.dataset.view===view));
  for (const button of $$('[data-scope]')) {
    const key=button.dataset.scope;
    const [,match]=scopes[key];
    // Switching tabs clears the stage. Show the number the user will actually see.
    const count=key===scope ? rows.length : matched.filter(match).length;
    button.setAttribute('aria-pressed',String(key===scope));
    button.querySelector('.total').textContent=count;
  }
  $('#summary').textContent='Найдено вакансий — '+rows.length;
  $('#clear').hidden = !(stage || $('#contact').value || terms.length);
  for (const control of $$('.choice')) {
    const select = control.querySelector('select');
    control.querySelector('.value').textContent = select.value ? select.selectedOptions[0].textContent : (select.id==='stage'?'Статус':'Контакты');
    control.classList.toggle('filtered',select.id!=='sort' && !!select.value);
  }
  if (!jobs.length) main.innerHTML = '<div class="empty"><h2>Нет вакансий</h2></div>';
  else if (!rows.length) main.innerHTML = '<div class="empty">'+icon('search',28)+'<h2>Совпадений нет</h2><button id="reset">Сбросить фильтры</button></div>';
  else main.innerHTML = view==='board' ? board(rows,scope!=='all' || !$('#clear').hidden,matched.filter(scopes[scope][1])) : list(rows);
  for (const id of expanded) {
    const details=$('article[data-id="'+id+'"] details');
    if (details) details.open=true;
  }
  const cards=$$('.results article');
  // Restore scrolling only after the new grid has its final height.
  if (keep && cards.length) {
    const heights=cards.map(card=>card.getBoundingClientRect().height);
    cards.forEach((card,i)=>fitCard(card,heights[i]));
  }
  for (const card of cards) cardSizes.observe(card,{box:'border-box'});
  if (!keep) main.scrollTo(0,0);
  for (const [selector,left,top] of scroll) $(selector)?.scrollTo(left,top);
  if (keep) for (const el of $$('.cards')) el.scrollTop = pos.get(el.parentElement.dataset.stage)||0;
  if (focus) $('[data-focus="'+focus+'"]')?.focus({preventScroll:keep});
  if (keep && move) $('[data-move="'+move+'"]')?.focus({preventScroll:true});
}

function setScope(value) {
  scope=value;
  history.replaceState(null,'',location.pathname+(scope==='all'?'':'#'+scope));
  render();
}
function reset(value='all') {
  $('#search').value = $('#stage').value = $('#contact').value = '';
  setScope(value);
}
$('#view').onclick = e => {
  const v=e.target.closest('button')?.dataset.view;
  if (v) {
    view=v;
    render();
  }
};
$('#scopes').onclick = e => {
  const key=e.target.closest('button')?.dataset.scope;
  if (key) {
    if (key!==scope) $('#stage').value='';
    setScope(key);
  }
};
function clearFilters() {
  reset();
  $('[data-scope="all"]').focus();
}
$('#clear').onclick=clearFilters;
main.addEventListener('click',e=>{
  if (e.target.closest('#reset')) return clearFilters();
  const stage=e.target.closest('[data-focus]')?.dataset.focus;
  if (stage) {
    $('#stage').value=$('#stage').value===stage?'':stage;
    render();
  }
});
$('#search').oninput = () => render();
for (const el of $$('.choice select')) el.onchange=()=>render();
document.addEventListener('keydown',e=>{
  if (dialog.open || e.ctrlKey || e.metaKey || e.altKey || e.target.matches('input,select')) return;
  if (e.key==='/') {e.preventDefault(); $('#search').focus();}
  if (e.key==='Escape') reset();
});
function notice(message,undo) {
  clearTimeout(timer);
  $('#toast span').textContent = message;
  $('#toast').hidden = false;
  lastUndo = undo;
  $('#undo').hidden = !undo;
  timer = setTimeout(()=>$('#toast').hidden=true,undo ? 11000 : 2800);
}
function error(text='') {
  $('#error').hidden=!text;
  $('#error').textContent=text;
}
function accept(data) {
  const next=JSON.stringify([data.today,data.jobs]);
  if (next!==version) {
    jobs=data.jobs.filter(j=>Object.hasOwn(stages,j.status)); today=data.today; version=next;
    render(true);
  }
}
async function refresh(manual=false) {
  if (saving || dialog.open || dragging) return;
  const seq=++serial;
  try {
    const data=await request('/jobs');
    if (seq!==serial || saving || dialog.open || dragging) return;
    accept(data);
    error();
    if (manual) notice('Данные обновлены');
  } catch(e) { error(e.message); }
}
async function save(job, change) {
  if (saving) return;
  saving=true;
  ++serial;
  $('#toast').hidden=true;
  document.body.classList.add('saving');
  try {
    const data=await request('/move',{id:job.id,identity:job.identity,status:job.status,...change});
    accept(data);
    const updated=jobs.find(j=>j.id===job.id);
    const el=main.querySelector('[data-id="'+job.id+'"]');
    if (el) {
      el.scrollIntoView({block:'nearest',inline:'nearest'});
      el.classList.add('flash');
    }
    error(data.warning);
    const message = updated ? updated.company+' → '+stages[updated.status] : job.company+' · Карточка удалена';
    notice(message, data.token ? {job:updated || job,undo:data.token} : undefined);
  } catch (e) {
    try {accept(await request('/jobs'));} catch {}
    error(e.message);
  } finally {
    saving=false;
    document.body.classList.remove('saving');
  }
}
$('#undo').onclick=()=>lastUndo && save(lastUndo.job,{undo:lastUndo.undo});
$('#hide').onclick=()=>$('#toast').hidden=true;
$('#refresh').onclick=()=>refresh(true);

function move(job,to,chooseDate=false) {
  if (saving || !job || !to || to===job.status) return;
  dialog.classList.toggle('deleting',to==='remove');
  if (to==='remove') {
    pending={job,to};
    $('#modal-heading').textContent='Удалить карточку с доски?';
    $('#target').textContent=job.company+' · '+job.role;
    $('#submission').hidden=$('#event').hidden=true;
    $('#sentOn').disabled=$('#on').disabled=true;
    $('.primary').textContent='Удалить';
    dialog.showModal();
    $('#cancel').focus();
    return;
  }
  const first = !job.sent && submitted.includes(to);
  const reverse = job.sent && to==='Evaluated';
  if (!first && !reverse && !chooseDate && to!=='Hired') return save(job,{to,date:today});
  pending={job,to,first};
  $('#modal-heading').textContent = first ? 'Отклик уже отправлен?' : reverse ? 'Убрать из отправленных?' : 'Сменить статус';
  $('#target').textContent=job.company+' · '+job.role+'\n'+stages[job.status]+' → '+stages[to];
  $('#submission').hidden=!first;
  $('#event').hidden=first && to==='Applied';
  const sentOn=$('#sentOn'), event=$('#on');
  sentOn.disabled=!first;
  event.disabled=$('#event').hidden;
  for (const el of [sentOn,event]) el.required=!el.disabled;
  event.value=sentOn.value=event.max=sentOn.max=today;
  event.min=job.applied||'';
  event.oninput=()=>{if(first) sentOn.max=event.value;};
  sentOn.oninput=()=>{event.min=sentOn.value;};
  $('.primary').textContent=first?'Да, отправлен':'Сохранить';
  dialog.showModal();
}
$('#cancel').onclick=()=>dialog.close();
dialog.querySelector('form').onsubmit=e=>{
  e.preventDefault();
  const {job,to,first}=pending;
  if (to==='remove') {
    dialog.close();
    return save(job,{remove:true,confirmed:true});
  }
  const date=$('#on').disabled?$('#sentOn').value:$('#on').value;
  dialog.close();
  save(job,{to,date,confirmed:first,applied:first?$('#sentOn').value:undefined});
};
main.addEventListener('change',e=>{
  if (!e.target.dataset.move) return;
  const j=jobs.find(j=>j.id===Number(e.target.dataset.move));
  const to=e.target.value;
  e.target.value=j.status;
  move(j,to,true);
});
function endDrag() {
  dragging=null;
  document.body.classList.remove('moving');
  for (const el of $$('.over,.dragged')) el.classList.remove('over','dragged');
}
main.addEventListener('dragstart',e=>{
  const card=e.target.closest('article');
  if (!card || saving || e.target.closest('a,select,summary')) {e.preventDefault();return;}
  dragging=jobs.find(j=>j.id===Number(card.dataset.id));
  e.dataTransfer.effectAllowed='move';
  e.dataTransfer.setData('text/plain',String(dragging.id));
  requestAnimationFrame(()=>{
    if (dragging) {card.classList.add('dragged');document.body.classList.add('moving');}
  });
});
main.addEventListener('dragover',e=>{
  if (!dragging) return;
  const lane=e.target.closest('section');
  const scroller=e.target.closest('.results,.dock') || main;
  if (e.clientX>window.innerWidth-45) scroller.scrollLeft+=18;
  if (e.clientX<45) scroller.scrollLeft-=18;
  for(const other of $$('.over')) if(other!==lane) other.classList.remove('over');
  if (!lane || dragging.status===lane.dataset.stage) return;
  e.preventDefault();
  e.dataTransfer.dropEffect='move';
  lane.classList.add('over');
});
main.addEventListener('drop',e=>{
  const to=e.target.closest('section')?.dataset.stage;
  if (!dragging || !to) return;
  e.preventDefault();
  const job=dragging;
  endDrag();
  move(job,to,e.shiftKey);
});
document.addEventListener('dragend',endDrag);
document.addEventListener('visibilitychange',()=>{if (!document.hidden) refresh();});
refresh();
