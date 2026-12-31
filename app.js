import { start, request } from './cloud.js?v=23d60111ded8';
await start();
import { stages as trackerStages, groups as trackerGroups, submitted, active, rejectionReasons, otherReason,
  reasonLimit, normalizeReason, withStatus, invitationLabels, messageLabels, isLinkedIn, contactKey, withContact,
  standaloneVisible } from './stages.js?v=23d60111ded8';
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
const contactDialog = $('#edit-contact');
const editing = () => dialog.open || contactDialog.open;
const rejection = $('#rejection');
const customReason = $('#customReason');
customReason.maxLength = reasonLimit;
for (const reason of [...rejectionReasons, otherReason]) {
  const label=document.createElement('label');
  const option=document.createElement('input');
  option.type='radio';
  option.name='reason';
  option.value=reason;
  option.required=true;
  if (reason===otherReason) option.setAttribute('aria-controls',customReason.id);
  label.append(option,reason);
  customReason.before(label);
}
rejection.onchange=e=>{
  if (e.target.name!=='reason') return;
  customReason.hidden=customReason.disabled=e.target.value!==otherReason;
  if (!customReason.hidden) customReason.focus();
};
customReason.oninput=()=>customReason.setCustomValidity(
  normalizeReason(customReason.value) ? '' : 'Введите причину отказа'
);
let jobs = [], today = '', view = 'board', scope = 'all';
let confirmedJobs = [], queue = [];
let network = [], visibleNetwork = [], networkScope = 'all';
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
  return key==='people' || Object.hasOwn(scopes,key) ? key : 'all';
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
// The network has its own statuses and never participates in the application pipeline.
const personLabels={pending:'Жду принятия',accepted:'В контактах',accepted_messaged:'Переписка',
  not_sent:'Не приглашал',no_pending:'Нет активного приглашения',unknown:'Не проверено'};
for (const [k,v] of Object.entries(personLabels)) $('#person-state').add(new Option(v,k));
const networkLanes=[
  ['pending','Жду принятия','Applied'],['accepted','В контактах','Responded'],
  ['accepted_messaged','Переписка','Interview'],['other','Остальные','Evaluated'],
];
function setupMode(peopleMode) {
  $('#scopes').hidden=peopleMode;
  $('#net-scopes').hidden=!peopleMode;
  $('#stage').closest('label').hidden=peopleMode;
  $('#contact').closest('label').hidden=peopleMode;
  $('#person-state').closest('label').hidden=!peopleMode;
  $('#sort option[value=score]').disabled=peopleMode;
  $('#sort option[value=score]').hidden=peopleMode;
  for (const a of $$('.boards a')) {
    if ((a.hash==='#people')===peopleMode) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
  const title=peopleMode?'Люди без вакансии':'Вакансии';
  $('h1').textContent=document.title=title;
  main.setAttribute('aria-label',title);
  $('.skip').textContent=peopleMode?'К контактам':'К вакансиям';
  $('#search').placeholder=peopleMode?'Имя, компания, должность…':'Компания, роль, контакт…';
}
function activity(p) {
  const events=[];
  if (p.contactStatus==='accepted_messaged') events.push([p.messagedAt,'Написал']);
  if (p.contactStatus.startsWith('accepted')) events.push([p.connectedOn,'В контактах с']);
  if (p.contactStatus==='pending') events.push([p.invitedAt,'Приглашение']);
  events.push([p.checked,'Сверено']);
  const [stamp,label]=events.find(([stamp])=>stamp)||['',''];
  return [String(stamp),label];
}
function networkCard(p) {
  const index=visibleNetwork.indexOf(p);
  const [stamp,label]=activity(p);
  const href=p.url || (p.linkedinSearch ? 'https://www.linkedin.com/search/results/people/?keywords='+encodeURIComponent(p.name) : '');
  const heading=link(href,esc(p.name)+' '+icon('arrow',13),'Открыть в LinkedIn · '+p.name);
  const choices=Object.entries(personLabels).map(([v,s])=>'<option value="'+v+'"'+(p.contactStatus===v?' selected':'')+'>'+s+'</option>').join('');
  const context=[...new Set([p.targetRole,p.context,p.note].filter(Boolean))].map(s=>'<p>'+esc(s)+'</p>').join('');
  return '<article class="net-card" data-profile="'+index+'"><div class="net-identity"><strong>'+heading+'</strong>'+
    (p.company?'<div class="net-company">'+esc(p.company)+'</div>':'')+'</div>'+
    '<div class="net-role">'+esc(p.title||'')+
      (context?'<details><summary>Подробнее</summary>'+context+'</details>':'')+'</div>'+
    '<div class="net-foot"><label class="net-state" data-state="'+esc(p.contactStatus)+'">'+
    esc(personLabels[p.contactStatus])+icon('chevron',13)+
    '<select data-standalone="'+index+'" aria-label="Статус · '+esc(p.name)+'"'+(saving?' disabled':'')+'>'+choices+'</select></label>'+
    (stamp?'<time datetime="'+esc(stamp.slice(0,10))+'">'+label+' '+date(stamp.slice(0,10))+'</time>':'')+'</div></article>';
}
function renderNetwork(terms) {
  const state=$('#person-state').value;
  const sort=$('#sort').value;
  const groups=['all',...new Set(visibleNetwork.flatMap(p=>p.groups||[]))];
  if (!groups.includes(networkScope)) networkScope='all';
  const base=visibleNetwork.filter(p=>{
    if (state && state!==p.contactStatus) return false;
    const search=norm([p.name,p.title,p.company,p.context,p.note,p.targetRole,p.url,...(p.groups||[])].join(' '));
    return terms.every(t=>search.includes(t));
  });
  const inGroup=(p,key)=>key==='all'||p.groups?.includes(key);
  const bar=$('#net-scopes');
  if (bar.dataset.groups!==JSON.stringify(groups)) {
    bar.dataset.groups=JSON.stringify(groups);
    bar.innerHTML=groups.map(key=>'<button data-network="'+esc(key)+'">'+esc(key==='all'?'Без вакансии':key)+' <span class="total"></span></button>').join('');
  }
  for(const button of bar.querySelectorAll('button')){
    const key=button.dataset.network;
    button.setAttribute('aria-pressed',String(networkScope===key));
    button.querySelector('.total').textContent=base.filter(p=>inGroup(p,key)).length;
  }
  const order=Object.keys(personLabels);
  const rows=base.filter(p=>inGroup(p,networkScope));
  const sortInvites=(a,b)=>(a.invitationOrder??-1)-(b.invitationOrder??-1);
  const onlyInvites=rows.every(p=>p.contactStatus==='pending');
  rows.sort((a,b)=>{
    const byDate=onlyInvites?sortInvites(a,b):activity(b)[0].localeCompare(activity(a)[0]);
    if (sort==='company') return (a.company||'￿').localeCompare(b.company||'￿','ru')||a.name.localeCompare(b.name);
    if (sort==='status') return order.indexOf(a.contactStatus)-order.indexOf(b.contactStatus)||byDate;
    return sort==='old'?-byDate:byDate;
  });
  $('#summary').textContent='Людей без вакансии — '+rows.length;
  $('#clear').hidden=!(terms.length||state||networkScope!=='all');
  $('#person-state').closest('label').querySelector('.value').textContent=$('#person-state').selectedOptions[0].textContent;
  if (!rows.length) {
    main.innerHTML='<div class="empty"><h2>'+(visibleNetwork.length?'Совпадений нет':'Нет контактов без вакансии')+'</h2>'+
      (visibleNetwork.length?'<button id="reset">Сбросить фильтры</button>':'')+'</div>';
  } else if (view==='list' || state || rows.every(p=>p.contactStatus===rows[0].contactStatus)) {
    main.innerHTML='<div class="'+(view==='list'?'net-list':'net-grid')+'">'+rows.map(networkCard).join('')+'</div>';
  } else {
    main.innerHTML='<div class="board net-board">'+networkLanes.map(([key,label,style])=>{
      const lane=rows.filter(p=>key==='other'?order.indexOf(p.contactStatus)>=3:p.contactStatus===key);
      if (key==='pending' && sort!=='company') lane.sort((a,b)=>sort==='old'?sortInvites(b,a):sortInvites(a,b));
      return '<div class="column"><section class="lane" data-stage="'+style+'" data-lane="'+key+'">'+
        '<h2>'+icon(style)+' '+label+' <span class="count">'+lane.length+'</span></h2><div class="cards">'+
        (lane.map(networkCard).join('')||'<p class="net-blank">Нет контактов</p>')+'</div></section></div>';
    }).join('')+'</div>';
  }
}
$('#net-scopes').onclick=e=>{
  const group=e.target.closest('button')?.dataset.network;
  if (group) {networkScope=group; render();}
};
main.addEventListener('change',e=>{
  if (!e.target.matches('[data-standalone]')) return;
  const p=visibleNetwork[Number(e.target.dataset.standalone)];
  const status=e.target.value;
  e.target.value=p.contactStatus;
  if (status!==p.contactStatus) savePerson(p,status);
});
async function savePerson(p,status,undo) {
  if (saving) return;
  ++serial;
  $('#toast').hidden=true;
  lastUndo=undefined;
  setSaving(true);
  try {
    const person={before:JSON.stringify(p)};
    const data=await request('/move',undo?{person,undo}:{person:{...person,status}});
    accept(data);
    error(data.warning || '');
    const updated=network.find(q=>q.url===p.url && q.name===p.name);
    if (!queue.length) notice(p.name+' · '+(undo?'Изменение отменено':'Статус сохранён'),
      data.token && updated ? {standalone:updated,undo:data.token} : undefined);
  } catch(e) {
    error(e.message);
    try {accept(await request('/jobs'));} catch { /* Keep the last confirmed state. */ }
  } finally {
    setSaving(false);
    if (queue.length) flush();
  }
}

function messageState(p) {
  return Object.hasOwn(messageLabels,p.message) ? p.message : '';
}
function contactFilter(j) {
  const filter = $('#contact').value;
  if (!filter) return true;
  if (filter === 'with') return !!j.people.length;
  if (filter === 'none') return !j.people.length;
  return contactRows(j.people).some(({person:p,emails}) => {
    if (filter === 'email') return emails.size>0;
    const state=messageState(p);
    if (filter === 'wrote') return state==='sent';
    if (filter === 'unwritten') return state==='not_sent' || (!state && p.status==='accepted');
    if (filter === 'waiting' || filter === 'replied') return state===filter;
    if (!isLinkedIn(p)) return false;
    if (filter === 'accepted') return p.status.startsWith('accepted');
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

function contactLabel(p) {
  const state=messageState(p);
  if (state) return messageLabels[state];
  if (!isLinkedIn(p)) return p.status==='pending' ? 'Ожидание' : 'Без отметки';
  if (p.status==='accepted_messaged') return 'Переписка';
  if (p.status==='no_pending') return 'Нет инвайта';
  return invitationLabels[p.status] ?? invitationLabels.unknown;
}

function contact({person:p,emails,threads}, index) {
  const telegram = /^https?:\/\/t\.me\//.test(p.url);
  const state=messageState(p);
  const cls=state || (p.status==='pending'?'pending':'unset');
  const label=contactLabel(p);
  const hint = [p.title,p.context,isLinkedIn(p) && invitationLabels[p.status],
    p.since && 'В контактах с '+date(p.since),p.note,p.description].filter(Boolean).join(' · ');
  const name = emails.has(p.name.trim().toLowerCase()) ? '' : esc(p.name)+(p.lookup ? ' (поиск)' : '');
  const glyph = telegram ? '<b aria-hidden="true" class="channel tg">'+icon('arrow',10)+'</b>' :
    '<svg class="channel" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">'+
    '<circle cx="4" cy="4" r="1.25"/><path d="M3 6h2v7H3zM7 6h2v1c1.7-2 5-1.6 5 2.2V13h-2.2V9.5c0-2.3-2.6-2.3-2.6 0V13H7z"/></svg>';
  const platform=telegram ? 'Telegram' : p.lookup ? 'Поиск в LinkedIn' : 'LinkedIn';
  const profile=p.url && p.status!=='email'
    ? link(p.url,glyph+(emails.size ? '' : '<span>'+name+'</span>'),platform+' · '+p.name+(p.lookup?' (поиск)':''),'profile') : '';
  const thread=[...threads].map(url=>link(url,icon('Responded',15),'Переписка · '+p.name,'mini')).join('');
  const who = (emails.size || !profile ? name : profile) + (!emails.size ? thread : '');
  const status='<button type="button" class="connection '+cls+'" data-person="'+index+'" aria-haspopup="dialog" '+
    'aria-label="Статус контакта · '+esc(p.name)+' · '+esc(label)+'" title="Изменить статус контакта">'+
    esc(label)+icon('chevron',12)+'</button>';
  const routes=emails.size ? '<div class="routes">'+profile+[...emails.values()].map(emailLink).join('')+thread+'</div>' : '';
  return '<div class="person" title="'+esc(hint)+'">'+
    (who ? '<span class="who">'+who+'</span>' : '')+
    status+routes+'</div>';
}

function contacts(j) {
  if (!j.people.length) return '';
  return '<div class="people">'+contactRows(j.people).map(row=>contact(row,j.people.indexOf(row.person))).join('')+'</div>';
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
// Keep unaffected cards and their contact links mounted during a move.
// Reconcile the sorted order too, including jobs tied to another application.
function renderRows(parent,rows,markup,changed) {
  if (!changed || !parent.childElementCount) {
    parent.innerHTML=rows.map(markup).join('');
    return;
  }
  parent.querySelector('[data-id="'+changed+'"]')?.remove();
  const existing=new Map(Array.from(parent.children,el=>[Number(el.dataset.id),el]));
  for (const [i,j] of rows.entries()) {
    const current=parent.children[i];
    const el=existing.get(j.id);
    if (!el) {
      if (current) current.insertAdjacentHTML('beforebegin',markup(j));
      else parent.insertAdjacentHTML('beforeend',markup(j));
    } else if (current!==el) parent.insertBefore(el,current || null);
  }
}
function laneHeading(status,available) {
  const active = $('#stage').value===status;
  const caption = active ? 'Показать все статусы' : 'Показать только «'+stages[status]+'»';
  return '<button data-focus="'+status+'" aria-pressed="'+active+'" '+(available?'title="'+caption+'"':'disabled')+'>'+icon(status,18)+stages[status]+
    '<span class="count">'+available+'</span><span class="zoom">'+icon(active?'close':'expand',15)+'</span></button>';
}
function board(rows,filtered,others,changed) {
  const buckets = Object.create(null);
  for (const j of rows) (buckets[j.status] ??= []).push(j);
  const all=Object.keys(stages);
  const visible=all.filter(s=>buckets[s]);
  const lanes=new Map(changed ? $$('.lane').map(el=>[el.dataset.stage,el]) : []);
  function fill(container,statuses) {
    for (const [i,status] of statuses.entries()) {
      const section=lanes.get(status) || document.createElement('section');
      const items=buckets[status] || [];
      const available=items.length || others.filter(j=>j.status===status).length;
      if (!lanes.has(status)) {
        section.className='lane';
        section.dataset.stage=status;
        section.append(document.createElement('h2'));
      }
      if (section.querySelector('.count')?.textContent!==String(available)) {
        section.firstElementChild.innerHTML=laneHeading(status,available);
      }
      section.classList.toggle('vacant',!items.length);
      let cards=section.querySelector('.cards');
      if (items.length) {
        if (!cards) {
          cards=document.createElement('div');
          cards.className='cards';
          section.append(cards);
        }
        renderRows(cards,items,card,changed);
      } else cards?.remove();
      if (container.children[i]!==section) container.insertBefore(section,container.children[i] || null);
    }
  }
  // Use spare columns for results without losing any of the drop targets.
  if ((filtered || !buckets.Evaluated) && visible.length<=4) {
    const sizes=visible.map(s=>(visible.length<4 && buckets[s].length>rows.length*.62)?'2fr':'1fr');
    if (!changed || !$('.focused')) main.innerHTML='<div class="focused"><div class="results"></div><div class="dock"></div></div>';
    $('.results').style.setProperty('--widths',sizes.join(' '));
    fill($('.results'),visible);
    fill($('.dock'),all.filter(s=>!buckets[s]));
  } else {
    const columns=buckets.Evaluated ? groups : [groups[1],groups[2],[...groups[3],'Evaluated']];
    if (!changed || $$('.column').length!==columns.length) main.innerHTML='<div class="board">'+
      '<div class="column"></div>'.repeat(columns.length)+'</div>';
    $$('.column').forEach((el,i)=>fill(el,columns[i]));
  }
}
function listRow(j) {
  return '<tr data-id="'+j.id+'" data-stage="'+j.status+'">'+
      '<td>'+company(j)+'<div class="line">'+place(j)+mail(j)+pay(j)+'</div></td>'+
      '<td><div class="job">'+esc(j.role)+'</div><div class="topic" title="'+esc(j.summary)+'">'+esc(j.topic)+'</div>'+outcome(j)+'</td>'+
      '<td>'+statusControl(j,true)+'</td><td>'+(j.status==='Evaluated'?'Оценка ':'')+eventDate(j)+ageTag(j)+'</td>'+
      '<td>'+(contacts(j)||'<span class="muted">—</span>')+'</td><td>'+(score(j)||'<span class="muted">—</span>')+'</td></tr>';
}
function list(rows,changed) {
  if (!changed || !$('tbody')) main.innerHTML='<div class="table-wrap"><table><thead><tr>'+
    ['Компания','Роль и задачи','Статус','Отклик → этап','Контакты','Балл'].map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody></tbody></table></div>';
  renderRows($('tbody'),rows,listRow,changed);
}

// A filtered stage can fill several columns. Its cards occupy one grid row
// per pixel of actual height, plus a gutter, in the original sorted order.
function fitCard(card,height) {
  card.style.gridRowEnd='span '+(Math.ceil(height)+10);
}
const cardSizes=new ResizeObserver(entries=>{
  for (const {target,borderBoxSize} of entries) fitCard(target,borderBoxSize[0].blockSize);
});
function render(keep=false,changed) {
  cardSizes.disconnect();
  const pos = new Map(keep ? $$('.cards').map(el=>[el.parentElement.dataset.stage,el.scrollTop]) : []);
  const scroll = keep ? ['main','.table-wrap','.results','.dock'].map(selector=>{
    const el=$(selector);
    return [selector,el?.scrollLeft || 0,el?.scrollTop || 0];
  }) : [];
  const {focus,move,person}=document.activeElement.dataset;
  const contactJob=document.activeElement.closest('[data-id]')?.dataset.id;
  const stage = $('#stage').value;
  const terms = norm($('#search').value.trim()).split(/\s+/).filter(Boolean);
  const peopleMode=scope==='people';
  setupMode(peopleMode);
  const matched = jobs.filter(j=>contactFilter(j) && matches(j,terms));
  const filtered = matched.filter(j=>!stage || j.status===stage);
  const rows = peopleMode ? [] : sorted(filtered.filter(scopes[scope][1]));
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
  if (peopleMode) renderNetwork(terms);
  else if (!jobs.length) main.innerHTML = '<div class="empty"><h2>Нет вакансий</h2></div>';
  else if (!rows.length) main.innerHTML = '<div class="empty">'+icon('search',28)+'<h2>Совпадений нет</h2><button id="reset">Сбросить фильтры</button></div>';
  else if (view==='board') board(rows,scope!=='all' || !$('#clear').hidden,matched.filter(scopes[scope][1]),changed);
  else list(rows,changed);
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
  if (keep && person) {
    const target=$('[data-id="'+contactJob+'"] [data-person="'+person+'"]');
    (target || $('#contact')).focus({preventScroll:true});
  }
}

function setScope(value) {
  scope=value;
  history.replaceState(null,'',location.pathname+(scope==='all'?'':'#'+scope));
  render();
}
function reset(value='all') {
  $('#search').value = $('#stage').value = $('#contact').value = $('#person-state').value = '';
  networkScope='all';
  if (value==='people' && $('#sort').value==='score') $('#sort').value='recent';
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
  if (scope==='people') {
    reset('people');
    $('[data-network="all"]').focus();
    return;
  }
  reset();
  $('[data-scope="all"]').focus();
}
$('#clear').onclick=clearFilters;
main.addEventListener('click',e=>{
  if (e.target.closest('#reset')) return clearFilters();
  const button=e.target.closest('[data-person]');
  if (button) {
    const job=jobs.find(j=>j.id===Number(button.closest('[data-id]').dataset.id));
    return editContact(job,Number(button.dataset.person));
  }
  const stage=e.target.closest('[data-focus]')?.dataset.focus;
  if (stage) {
    $('#stage').value=$('#stage').value===stage?'':stage;
    render();
  }
});
$('#search').oninput = () => render();
for (const el of $$('.choice select')) el.onchange=()=>render();
document.addEventListener('keydown',e=>{
  if (editing() || e.ctrlKey || e.metaKey || e.altKey || e.target.matches('input,select')) return;
  if (e.key==='/') {e.preventDefault(); $('#search').focus();}
  if (e.key==='Escape') reset(scope==='people'?'people':'all');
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
  if (document.body.classList.contains('locked')) return;
  $('#error').hidden=!text;
  $('#error').textContent=text;
}
function accept(data) {
  confirmedJobs=data.jobs.filter(j=>Object.hasOwn(stages,j.status));
  network=data.people || [];
  visibleNetwork=standaloneVisible(network,data.jobs);
  today=data.today;
  showChanges();
}

// Server replies can arrive while a different card is being dragged. Don't
// replace the drag source or let a reply erase moves still waiting to be saved.
function showChanges(changed) {
  if (dragging) return;
  const rows=confirmedJobs.slice();
  for (const {job,after,index,change} of queue) {
    const i=rows.findIndex(j=>j.id===job.id);
    if (i<0) {
      if (change.undo && after) rows.splice(index,0,after);
    } else if (after) rows[i]=after;
    else rows.splice(i,1);
  }
  const next=JSON.stringify([today,rows,visibleNetwork]);
  if (next!==version) {
    jobs=rows;
    version=next;
    render(true,changed);
  }
}
async function refresh(manual=false) {
  if (saving || editing() || dragging) return;
  const seq=++serial;
  try {
    const data=await request('/jobs');
    if (seq!==serial || saving || editing() || dragging) return;
    accept(data);
    error();
    if (manual) notice('Данные обновлены');
  } catch(e) { if (seq===serial) error(e.message); }
}
function save(job,change,restore) {
  ++serial;
  $('#toast').hidden=true;
  lastUndo=undefined;
  const index=restore?.index ?? jobs.findIndex(j=>j.id===job.id);
  const after=restore ? restore.previous : change.remove ? null
    : change.contact ? withContact(job,change) : withStatus(job,change);
  const person=change.contact?.index ?? restore?.person;
  queue.push({job,change,after,index,person,expected:restore?.deleted ? undefined : job});
  showChanges(job.id);
  const el=main.querySelector('[data-id="'+job.id+'"]');
  if (el) {
    const target=el.querySelector('[data-person="'+person+'"]') || el;
    target.scrollIntoView({block:'nearest',inline:'nearest'});
    target.classList.add('flash');
  }
  if (!saving) flush();
}

function setSaving(value) {
  saving=value;
  for (const select of $$('[data-standalone]')) select.disabled=value;
  if (document.body.classList.contains('locked')) return;
  document.body.classList.toggle('saving',value);
  $('#refresh').disabled=value;
  const logout=$('#cloud-out');
  if (logout) logout.disabled=value;
}

async function flush() {
  setSaving(true);
  const warnings=[];
  try {
    while (queue.length) {
      const {job,change,index,expected,person}=queue[0];
      let data;
      try {
        data=await request('/move',{id:job.id,identity:job.identity,status:job.status,...change},expected);
      } catch (e) {
        if (document.body.classList.contains('locked')) return;
        // Later moves on the same card depend on the failed transition.
        // Other cards are independent and can still be saved.
        queue=queue.filter(entry=>entry.job.id!==job.id);
        showChanges();
        warnings.push(job.company+' · '+e.message);
        error(warnings.join(' · '));
        try { accept(await request('/jobs')); } catch {
          if (document.body.classList.contains('locked')) return;
        }
        continue;
      }
      queue.shift();
      accept(data);
      if (data.warning) warnings.push(job.company+' · '+data.warning);
      if (!queue.length) {
        const updated=confirmedJobs.find(j=>j.id===job.id);
        const message=person!==undefined ? job.people[person].name+' · '+(change.undo?'Изменение отменено':'Статус сохранён')
          : updated ? updated.company+' → '+stages[updated.status] : job.company+' · Карточка удалена';
        notice(message, data.token ? {job:updated || job,undo:data.token,previous:job,index,person,deleted:!updated} : undefined);
      }
    }
    error(warnings.join(' · '));
  } finally {
    setSaving(false);
  }
}
window.addEventListener('beforeunload',e=>{
  if ((!saving && !queue.length) || document.body.classList.contains('locked')) return;
  e.preventDefault();
  e.returnValue=true;
});
$('#undo').onclick=()=>{
  if (!lastUndo) return;
  if (lastUndo.standalone) return savePerson(lastUndo.standalone,undefined,lastUndo.undo);
  save(lastUndo.job,{undo:lastUndo.undo},lastUndo);
};
$('#hide').onclick=()=>$('#toast').hidden=true;
$('#refresh').onclick=()=>refresh(true);

const contactForm=contactDialog.querySelector('form');
const invitation=$('#invitation');
const contactSave=contactDialog.querySelector('.primary');
for (const [value,label] of Object.entries(invitationLabels)) invitation.add(new Option(label,value));
for (const [value,label] of Object.entries(messageLabels)) {
  const choice=document.createElement('label');
  const input=document.createElement('input');
  input.type='radio';
  input.name='message';
  input.value=value;
  choice.append(input,label);
  $('#message-options').append(choice);
}
let contactEdit;
function editContact(job,index) {
  const person=job.people[index];
  contactEdit={job,index,person};
  $('#contact-name').textContent=person.name;
  $('#contact-company').textContent=job.company+' · '+job.role;
  invitation.disabled=$('#invitation-field').hidden=!isLinkedIn(person);
  invitation.value=person.status;
  for (const input of contactForm.elements.message) input.checked=input.value===person.message;
  updateContactForm();
  contactDialog.showModal();
  ($('#message-options :checked') || $('#message-options input')).focus();
}
function contactChange() {
  const {index,person}=contactEdit;
  const status=invitation.disabled ? person.status : invitation.value;
  return {index,before:contactKey(person),status,message:contactForm.elements.message.value};
}
function updateContactForm() {
  const {job,index}=contactEdit;
  const contact=contactChange();
  $('#clear-message').disabled=!contact.message;
  contactSave.disabled=contactKey(withContact(job,{contact}).people[index])===contact.before;
}
contactForm.onchange=updateContactForm;
$('#clear-message').onclick=()=>{
  for (const input of contactForm.elements.message) input.checked=false;
  updateContactForm();
  $('#message-options input').focus();
};
$('#cancel-contact').onclick=()=>contactDialog.close();
contactForm.onsubmit=e=>{
  e.preventDefault();
  if (contactSave.disabled) return;
  const {job,index}=contactEdit;
  const current=jobs.find(j=>j.id===job.id);
  const contact=contactChange();
  contactDialog.close();
  if (!current?.people[index] || current.identity!==job.identity ||
      contactKey(current.people[index])!==contact.before) {
    return error('Контакт изменился. Откройте его заново');
  }
  save(current,{contact});
};

function move(job,to,chooseDate=false) {
  if (!job || !to || to===job.status) return;
  const rejecting=to==='Rejected';
  rejection.hidden=rejection.disabled=!rejecting;
  for (const option of rejection.querySelectorAll('input[type=radio]')) option.checked=false;
  customReason.hidden=customReason.disabled=true;
  customReason.value='';
  customReason.setCustomValidity('');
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
  if (!first && !reverse && !chooseDate && !rejecting && to!=='Hired') return save(job,{to,date:today});
  pending={job,to,first};
  $('#modal-heading').textContent = first ? 'Отклик уже отправлен?' : reverse ? 'Убрать из отправленных?' : rejecting ? 'Отметить отказ' : 'Сменить статус';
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
  const choice=e.currentTarget.elements.reason.value;
  const reason=to==='Rejected' ? normalizeReason(choice===otherReason ? customReason.value : choice) : undefined;
  if (to==='Rejected' && !reason) return;
  dialog.close();
  save(job,{to,date,reason,confirmed:first,applied:first?$('#sentOn').value:undefined});
};
main.addEventListener('change',e=>{
  if (!e.target.dataset.move) return;
  const j=jobs.find(j=>j.id===Number(e.target.dataset.move));
  const to=e.target.value;
  e.target.value=j.status;
  move(j,to,true);
});
function endDrag() {
  if (!dragging) return;
  dragging=null;
  document.body.classList.remove('moving');
  for (const el of $$('.over,.dragged')) el.classList.remove('over','dragged');
  showChanges();
}
main.addEventListener('dragstart',e=>{
  const card=e.target.closest('article');
  if (!card || scope==='people' || e.target.closest('a,select,button')) {e.preventDefault();return;}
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
