import { start, request } from './cloud.js?v=cards3';
await start();
import { stages, groups, submitted, active } from './stages.js?v=cards3';

const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));
const paths = {
  board: 'M3 4h18v16H3z M9 4v16 M15 4v16',
  list: 'M8 5h13M8 12h13M8 19h13M3 5h.2M3 12h.2M3 19h.2',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
  refresh: 'M20 10a8.3 8.3 0 0 0-14-4L3 9m0-6v6h6M4 14a8.3 8.3 0 0 0 14 4l3-3m0 6v-6h-6',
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
window.addEventListener('hashchange',()=>reset(readScope()));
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
  const options = Object.entries(stages).map(([v,label])=>'<option value="'+v+'" '+(v===j.status?'selected':'')+'>'+label+'</option>').join('');
  return '<label title="Сменить статус · №'+j.id+'" class="state '+(full?'badge':'dots')+'">'+
    (full?icon(j.status,14)+stages[j.status]+icon('chevron',13):icon('more',18))+
    '<select data-move="'+j.id+'" aria-label="Сменить статус или удалить вакансию №'+j.id+'">'+options+'<hr><option value="remove">Удалить…</option></select></label>';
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
  const glyph = telegram ? '<b class="channel tg">↗</b>' : '<b class="channel">in</b>';
  const platform=telegram ? 'Telegram' : p.lookup ? 'Поиск в LinkedIn' : 'LinkedIn';
  const profile=p.url && p.status!=='email'
    ? link(p.url,glyph+(emails.size ? '' : '<span>'+name+'</span>'),platform+' · '+p.name,'profile') : '';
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
  return '<div class="people">'+contactRows(j.people).map(contact).join('')+'</div>';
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
  const hash = [...j.company].reduce((x,c)=>(x*31+c.codePointAt(0))%127,0);
  const logo = '<span class="logo tint'+(hash%8)+'" aria-hidden="true">'+esc(j.company[0].toUpperCase())+'</span>';
  const name = j.job ? link(j.job,esc(j.company)+'&nbsp;'+icon('arrow',12),'Открыть вакансию · '+j.company,'org') : esc(j.company);
  return '<div class="company">'+logo+'<strong>'+name+'</strong></div>';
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
  const meta = place(j)+score(j)+ageTag(j)+pay(j);
  return '<article draggable="true" data-id="'+j.id+'" aria-label="'+esc(j.company)+' · '+esc(j.role)+'">'+
    '<div class="headline">'+company(j)+mail(j)+eventDate(j)+statusControl(j,false)+'</div>'+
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
    '<h2><button data-focus="'+status+'" '+(available?'title="'+caption+'"':'disabled')+'>'+icon(status,17)+stages[status]+
    '<span class="zoom">'+icon(active?'close':'expand',14)+'</span><span class="count">'+available+'</span></button></h2>'+
    (n?'<div class="cards">'+rows.map(card).join('')+'</div>':'')+'</section>';
}
function board(rows,filtered,others) {
  const buckets = Object.create(null);
  for (const j of rows) (buckets[j.status] ??= []).push(j);
  const all=Object.keys(stages);
  const visible=all.filter(s=>buckets[s]);
  // When filtering, use spare columns for results and keep every drop target.
  if (filtered && visible.length<=4) {
    const sizes=visible.map(s=>(visible.length<4 && buckets[s].length>rows.length*.62)?'2fr':'1fr');
    const dock=all.filter(s=>!buckets[s]).map(s=>lane(s,[],others.filter(j=>j.status===s).length)).join('');
    return '<div class="focused"><div class="results" style="--widths:'+sizes.join(' ')+'">'+
      visible.map(s=>lane(s,buckets[s])).join('')+'</div><div class="dock">'+dock+'</div></div>';
  }
  return '<div class="board">'+groups.map(group=>'<div class="column">'+group.map(s=>lane(s,buckets[s]||[])).join('')+'</div>').join('')+'</div>';
}
function list(rows) {
  return '<div class="table-wrap"><table><thead><tr>'+['Компания','Роль и задачи','Статус','Отклик → этап','Контакты','Балл'].map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+
    rows.map(j=>'<tr data-id="'+j.id+'" data-stage="'+j.status+'">'+
      '<td>'+company(j)+'<div class="line">'+place(j)+mail(j)+pay(j)+'</div></td>'+
      '<td><div class="job">'+esc(j.role)+'</div><div class="topic" title="'+esc(j.summary)+'">'+esc(j.topic)+'</div>'+outcome(j)+'</td>'+
      '<td>'+statusControl(j,true)+'</td><td>'+(j.status==='Evaluated'?'Оценка ':'')+eventDate(j)+ageTag(j)+'</td>'+
      '<td>'+contacts(j,true)+'</td><td>'+(score(j)||'—')+'</td></tr>').join('')+'</tbody></table></div>';
}

function render(keep=false) {
  const pos = new Map(keep ? $$('.cards').map(el=>[el.parentElement.dataset.stage,el.scrollTop]) : []);
  const top = keep ? $('.table-wrap')?.scrollTop : 0;
  const left = keep ? main.scrollLeft : 0;
  const stage = $('#stage').value;
  const terms = norm($('#search').value.trim()).split(/\s+/).filter(Boolean);
  const matched = jobs.filter(j=>contactFilter(j) && matches(j,terms));
  const filtered = matched.filter(j=>!stage || j.status===stage);
  const rows = sorted(filtered.filter(scopes[scope][1]));
  for (const button of $$('[data-view]')) button.setAttribute('aria-pressed',String(button.dataset.view===view));
  $('#scopes').innerHTML = Object.entries(scopes).map(([key,[label,match]])=>'<button data-scope="'+key+'" aria-pressed="'+(key===scope)+'" aria-label="'+label+'">'+
    (key==='waiting'?'<i>Без ответа</i> 7+ дней':label)+'<span>'+filtered.filter(match).length+'</span></button>').join('');
  $('#clear').hidden = !(stage || $('#contact').value || terms.length);
  for (const control of $$('.choice')) {
    const select = control.querySelector('select');
    control.querySelector('.value').textContent = select.value ? select.selectedOptions[0].textContent : (select.id==='stage'?'Статус':'Контакты');
    control.classList.toggle('filtered',select.id!=='sort' && !!select.value);
  }
  if (!jobs.length) main.innerHTML = '<div class="empty"><h2>Нет вакансий</h2></div>';
  else if (!rows.length) main.innerHTML = '<div class="empty">'+icon('search',28)+'<h2>Совпадений нет</h2><button id="reset">Сбросить фильтры</button></div>';
  else main.innerHTML = view==='board' ? board(rows,scope!=='all' || !$('#clear').hidden,matched.filter(scopes[scope][1])) : list(rows);
  for (const el of $$('.cards')) el.scrollTop = pos.get(el.parentElement.dataset.stage)||0;
  if ($('.table-wrap')) $('.table-wrap').scrollTop = top||0;
  main.scrollLeft = left;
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
$('#clear').onclick=()=>reset();
main.addEventListener('click',e=>{
  if (e.target.closest('#reset')) return reset();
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
  if (!card || saving || e.target.closest('a,select')) {e.preventDefault();return;}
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
  if (e.clientX>window.innerWidth-45) main.scrollLeft+=18;
  if (e.clientX<45) main.scrollLeft-=18;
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
