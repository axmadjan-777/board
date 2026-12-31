import { stages, submitted, normalizeReason, withStatus, withContact,
  invitationLabels, standaloneVisible, withStandalone } from './stages.js?v=23d60111ded8';

const owner = 'axmadjan-777';
const ownerId = 101251032;
const repo = 'board-store';
const repoId = 1513930958;
const root = '/repos/' + owner + '/' + repo;
const file = root + '/contents/board.json';
const github = 'https://api.github.com';
const author = { name:owner, email:ownerId+'+'+owner+'@users.noreply.github.com' };
const issueToken = new URL('https://github.com/settings/personal-access-tokens/new');
issueToken.search = new URLSearchParams({
  name: 'Vacancy board', target_name: owner, expires_in: '30', contents: 'write',
});
const $ = selector => document.querySelector(selector);
const mismatch = 'Карточка изменилась. Проверьте её и повторите перенос';
const invalid = 'Не удалось прочитать board.json в закрытом репозитории';
const moscowDate = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Moscow', year: 'numeric', month: '2-digit', day: '2-digit',
});

let credential = '';
let ready = false;
let prefetched;
let undoable;
let current;
let readNumber = 0;

function guard(ok, message = invalid) {
  if (!ok) throw new Error(message);
}

function clearSession() {
  ready = false;
  credential = '';
  prefetched = undoable = current = undefined;
  document.body.classList.add('locked');
  document.body.replaceChildren();
}

function logout() {
  clearSession();
  location.reload();
}

async function api(path, body) {
  guard(credential, 'Войдите заново');
  let res;
  try {
    res = await fetch(github + path, {
      method: body ? 'PUT' : 'GET',
      cache: 'no-store', credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer',
      signal: AbortSignal.timeout(20000),
      headers: {
        Authorization: 'Bearer ' + credential,
        Accept: 'application/vnd.github+json',
        ...(body && { 'Content-Type': 'application/json' }),
      },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error('Нет связи с GitHub. Обновите доску, чтобы проверить изменения');
  }
  if (res.status === 429 || res.headers.get('x-ratelimit-remaining') === '0' && !res.ok) {
    throw new Error('GitHub временно ограничил запросы. Попробуйте позже');
  }
  if ([401,403,404].includes(res.status)) {
    if (ready && !body) logout();
    throw new Error(res.status === 401 ? 'Токен недействителен или истёк'
      : 'Проверьте доступ токена к board-store и право Contents → Read and write');
  }
  if (res.status === 409 || res.status === 422) throw Object.assign(new Error(mismatch),{status:res.status});
  guard(res.ok, 'GitHub не принял запрос. Обновите доску и попробуйте снова');
  try {
    return await res.json();
  } catch {
    throw new Error('Не удалось прочитать ответ GitHub');
  }
}

async function checkRepository() {
  const repository = await api(root);
  const allowed = repository.id === repoId && repository.owner?.id === ownerId
    && repository.full_name === owner + '/' + repo
    && repository.private === true && repository.visibility === 'private';
  if (!allowed && ready) logout();
  guard(allowed, 'Закрытое хранилище недоступно');
}

function isDate(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
    && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0,10) === value;
}
const isId = id => Number.isSafeInteger(id) && id > 0;
const isStatus = status => typeof status === 'string' && status!=='SKIP' && Object.hasOwn(stages,status);
const isIdentity = identity => typeof identity === 'string' && /^[0-9a-f]{64}$/.test(identity);
const optionalText = v => v == null || typeof v === 'string';

function validateJob(j) {
  guard(j && isId(j.id) && (isStatus(j.status) || j.status==='SKIP') && isIdentity(j.identity));
  guard(typeof j.company === 'string' && j.company && typeof j.role === 'string');
  guard([j.job,j.mail,j.topic,j.summary,j.place,j.outcome].every(optionalText));
  guard(typeof j.sent === 'boolean' && (j.applied === '' || isDate(j.applied))
    && (j.event === '' || isDate(j.event)));
  guard((j.after == null || isId(j.after)) && (j.score == null || Number.isFinite(j.score)));
  for (const pay of [j.ask,j.range]) {
    if (pay == null) continue;
    guard(Number.isFinite(pay.amount) && (pay.max == null || Number.isFinite(pay.max)));
    guard(typeof pay.currency === 'string' && ['hour','month','year'].includes(pay.period) && optionalText(pay.note));
  }
  guard(Array.isArray(j.people));
  for (const p of j.people) {
    guard(p && typeof p.name === 'string' && typeof p.status === 'string'
      && [p.title,p.context,p.url,p.thread,p.email,p.note,p.description,p.action,p.message].every(optionalText)
      && (p.since == null || p.since === '' || isDate(p.since)));
  }
}

function validateDocument(doc) {
  guard([1,2].includes(doc?.schema) && Array.isArray(doc.jobs));
  if (doc.schema === 2) {
    guard(doc.pending == null && doc.conflicts == null);
  } else {
    guard(Array.isArray(doc.pending) && Array.isArray(doc.conflicts));
  }
  doc.jobs.forEach(validateJob);
  guard(new Set(doc.jobs.map(j=>j.id)).size === doc.jobs.length);
  if (doc.people !== undefined) {
    guard(Array.isArray(doc.people));
    for (const p of doc.people) {
      guard(p && typeof p.name === 'string' && p.name.trim() &&
        typeof p.contactStatus === 'string' && Object.hasOwn(invitationLabels,p.contactStatus) &&
        [p.company,p.title,p.url,p.note].every(optionalText) &&
        [p.connectedOn,p.checked].every(v=>v==null || v==='' || isDate(v)) &&
        (p.excluded==null || typeof p.excluded==='boolean'));
    }
  }
  for (const op of doc.pending ?? []) {
    guard(op && typeof op.op === 'string' && isId(op.id) && isStatus(op.to));
  }
  for (const op of doc.conflicts ?? []) {
    guard(op && typeof op.op === 'string' && optionalText(op.reason));
  }
}

function encode(doc) {
  const bytes = new TextEncoder().encode(JSON.stringify(doc));
  guard(bytes.length <= 1000000, 'Файл доски превышает 1 МБ. Перенос не сохранён');
  let binary = '';
  for (let offset=0;offset<bytes.length;offset+=8192) {
    binary += String.fromCharCode(...bytes.subarray(offset,offset+8192));
  }
  return btoa(binary);
}

async function load() {
  await checkRepository();
  const data = await api(file + '?ref=main');
  guard(data.type === 'file' && data.encoding === 'base64' && typeof data.sha === 'string');
  let doc;
  try {
    const bytes = Uint8Array.from(atob(data.content),c=>c.charCodeAt(0));
    doc = JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
    validateDocument(doc);
  } catch {
    throw new Error(invalid);
  }
  return { doc, sha:data.sha };
}

async function save({doc,sha}) {
  await checkRepository();
  const saved = await api(file,{message:'Update board',branch:'main',sha,content:encode(doc),author,committer:author});
  guard(typeof saved?.content?.sha === 'string','Проверьте сохранение, обновив доску');
  return saved.content.sha;
}

function project(job, op) {
  guard(job && job.status === op.status && job.identity === op.identity, mismatch);
  guard(isStatus(op.to) && op.to !== job.status && isDate(op.date), 'Проверьте статус и дату');
  const first = !job.sent && submitted.includes(op.to);
  if (first) guard(op.confirmed === true && isDate(op.applied) && op.applied <= op.date
    && (op.to !== 'Applied' || op.applied === op.date), 'Подтвердите дату отправки отклика');
  const updated=withStatus(job,op);
  guard(!updated.applied || updated.applied <= op.date, 'Дата события раньше отклика');
  return updated;
}

function projection(doc) {
  const map = new Map(doc.jobs.map(j=>[j.id,j]));
  for (const op of doc.pending ?? []) map.set(op.id,project(map.get(op.id),op));
  return map;
}

function status(doc) {
  const label = $('#cloud-state');
  const conflicts = doc.conflicts?.length ?? 0;
  const message = conflicts ? 'Конфликты · '+conflicts : 'Сохранено в GitHub';
  label.querySelector('.cloud-label').textContent=message;
  label.setAttribute('aria-label',message+' · История изменений');
  label.dataset.kind = conflicts ? 'conflicts' : 'saved';
  const saved = new Date(doc.updatedAt ?? doc.syncedAt);
  label.title = Number.isFinite(+saved)
    ? 'Последнее изменение · '+saved.toLocaleString('ru-RU',{dateStyle:'short',timeStyle:'short'})
    : 'История изменений';
}

function mountControls() {
  const tools = document.createElement('div');
  tools.className='cloud-tools';
  tools.innerHTML='<button id="cloud-state" type="button" aria-live="polite">'+
    '<span data-icon="saved"></span><span data-icon="warning"></span><span class="cloud-label">GitHub</span></button>'+
    '<span id="cloud-saving" role="status" aria-label="Сохранение в GitHub"><span data-icon="refresh"></span><span class="cloud-label">Сохранение…</span></span>'+
    '<button type="button" id="cloud-out" title="Выйти" aria-label="Выйти"><span data-icon="logout"></span><span class="cloud-label">Выйти</span></button>';
  $('.top .spacer').after(tools);
  $('#cloud-state').onclick=()=>window.open('https://github.com/'+owner+'/'+repo+'/commits/main/board.json','_blank','noopener,noreferrer');
  $('#cloud-out').onclick=logout;
}

export async function start() {
  document.body.classList.add('locked');
  const gate = document.createElement('div');
  gate.id='cloud-login';
  document.body.append(gate);
  if (window.self!==window.top || !window.isSecureContext ||
      location.origin!=='https://axmadjan-777.github.io' || location.pathname!=='/board/') {
    gate.textContent='Откройте https://axmadjan-777.github.io/board/ в отдельной вкладке';
    return new Promise(()=>{});
  }
  window.addEventListener('pagehide',clearSession);
  window.addEventListener('pageshow',e=>{ if (e.persisted) location.reload(); });
  gate.innerHTML=`
    <form id="board-signin" method="post" action="./" autocomplete="on">
      <div class="brand"></div>
      <label for="board-account">Аккаунт GitHub</label>
      <input id="board-account" name="username" type="text" value="axmadjan-777" autocomplete="username" spellcheck="false" autocapitalize="none" autocorrect="off" required>
      <label for="board-key" style="margin-top:14px">Токен доступа GitHub</label>
      <input id="board-key" name="password" type="password" placeholder="github_pat_…" autocomplete="current-password" spellcheck="false" autocapitalize="none" autocorrect="off" required>
      <p class="login-error" role="alert" hidden></p>
      <button type="submit">Открыть доску</button>
      <p class="login-memory">Для автозаполнения сохраните токен в менеджере паролей при первом входе.</p>
      <div class="login-help">
        <a target="_blank" rel="noopener noreferrer">Создать токен в GitHub ↗</a>
        <p>В <strong>Only select repositories</strong> выберите только <strong>board-store</strong>. Для <strong>Contents</strong> укажите <strong>Read and write</strong>.</p>
      </div>
    </form>`;
  const heading=document.createElement('h1');
  heading.textContent=location.hash==='#people'?'Люди':'Вакансии';
  gate.querySelector('.brand').append($('header .brand svg').cloneNode(true),heading);
  gate.querySelector('.login-help a').href=issueToken;
  const form = gate.querySelector('form');
  const account = gate.querySelector('#board-account');
  const input = gate.querySelector('#board-key');
  const error = gate.querySelector('.login-error');
  const button = gate.querySelector('button');
  return new Promise(resolve=>{
    form.onsubmit=async e=>{
      e.preventDefault();
      if (button.disabled) return;
      button.disabled=true;
      error.hidden=true;
      button.textContent='Проверяю доступ…';
      try {
        guard(account.value.trim()===owner,'Доступ только для '+owner);
        credential=input.value.trim();
        guard(/^github_pat_[a-zA-Z0-9_]+$/.test(credential),'Вставьте токен, который начинается с github_pat_. Пароль от GitHub сюда вводить не нужно.');
        const user=await api('/user');
        guard(user.id===ownerId && user.login===owner,'Доступ только для владельца доски');
        prefetched=await load();
        projection(prefetched.doc);
        guard(input.value.trim()===credential && account.value.trim()===owner,'Данные входа изменились. Повторите вход');
        mountControls();
        ready=true;
        gate.remove();
        document.body.classList.remove('locked');
        resolve();
      } catch(e) {
        credential='';
        prefetched=undefined;
        error.textContent=e.message;
        error.hidden=false;
        button.textContent='Открыть доску';
        button.disabled=false;
        if (account.value.trim()!==owner) {
          account.focus();
          account.select();
        } else {
          input.focus();
          input.select();
        }
      }
    };
  });
}

// Writes are serialized by the UI. Reuse the last confirmed SHA for a conditional
// write. On a conflict, reload once and only reapply to an unchanged card.
export async function request(path,body,expected) {
  guard(ready,'Войдите заново');
  const seq=++readNumber;
  const state=(path==='/jobs' ? prefetched : current) || await load();
  prefetched=undefined;
  try {
    return await apply(state,body,expected,seq);
  } catch (e) {
    if (e.status!==409 || !body || body.undo || !ready) throw e;
    return apply(await load(),body,expected,seq);
  }
}

// A standalone contact is never a job. Keep the entire jobs array, including
// any older pending transitions, intact when editing the network.
async function savePerson(doc,sha,jobs,body,today) {
  const {person,undo}=body;
  guard(person && typeof person.before==='string' &&
    Object.keys(body).every(k=>k==='person' || k==='undo') &&
    Object.keys(person).every(k=>k==='before' || (!undo && k==='status')) &&
    (!Object.hasOwn(body,'undo') || (typeof undo==='string' && undo)), 'Проверьте изменение контакта');
  const people=doc.people ?? [];
  const index=people.findIndex(p=>JSON.stringify(p)===person.before);
  let token;
  if (undo) {
    guard(undoable && undoable.token===undo && undoable.sha===sha &&
      undoable.before===person.before && performance.now()<undoable.until &&
      index>=0 && standaloneVisible(people,jobs).includes(people[index]),
      'Отмена недоступна. Доска изменилась или время истекло');
    doc.people=people.with(index,undoable.previous);
  } else {
    doc.people=withStandalone(people,jobs,body,today);
    token=crypto.randomUUID();
  }
  doc.updatedAt=new Date().toISOString();
  validateDocument(doc);
  const next=await save({doc,sha});
  undoable=token && {token,sha:next,previous:people[index],before:JSON.stringify(doc.people[index]),
    until:performance.now()+11000};
  return {sha:next,token};
}

async function apply(state,body,prior,seq) {
  const doc={...state.doc};
  let sha=state.sha;
  let map=projection(doc);
  let token;
  const today=moscowDate.format(new Date());
  if (body) guard(!doc.conflicts?.length, 'Сначала проверьте конфликты в board.json');
  if (body && Object.hasOwn(body,'person')) {
    ({sha,token}=await savePerson(doc,sha,[...map.values()],body,today));
  } else if (body) {
    guard(isId(body.id),mismatch);
    const job=map.get(body.id);
    let deletedAt;
    if (body.undo) {
      guard(undoable && undoable.token===body.undo && undoable.id===body.id &&
        undoable.sha===sha && performance.now()<undoable.until,
        'Отмена недоступна. Доска изменилась или время истекло');
      const previous=undoable.previous;
      guard(previous.identity===body.identity,mismatch);
      if (undoable.deletedAt!==undefined) {
        guard(!job && !prior && previous.status===body.status,mismatch);
        const entries=[...map];
        entries.splice(undoable.deletedAt,0,[body.id,previous]);
        map=new Map(entries);
      } else {
        guard(job && prior && job.identity===body.identity && job.status===body.status &&
          JSON.stringify(job)===JSON.stringify(prior),mismatch);
        map.set(body.id,previous);
      }
    } else {
      guard(job && prior && body.status===job.status && body.identity===job.identity &&
        JSON.stringify(job)===JSON.stringify(prior),mismatch);
      guard(typeof crypto.randomUUID==='function','Обновите браузер для изменения карточек');
      if (body.contact) {
        guard(!body.remove && !body.to,'Проверьте изменение контакта');
        map.set(body.id,withContact(job,body));
      } else if (body.remove===true) {
        guard(body.confirmed===true && !body.to,'Подтвердите удаление карточки');
        deletedAt=[...map.keys()].indexOf(body.id);
        map.delete(body.id);
      } else {
        guard(isDate(body.date) && body.date<=today,'Выберите сегодняшнюю или прошедшую дату');
        if (body.to==='Rejected') guard(normalizeReason(body.reason),'Укажите причину отказа');
        map.set(body.id,project(job,body));
      }
      token=crypto.randomUUID();
    }
    doc.schema=2;
    doc.jobs=[...map.values()];
    doc.updatedAt=new Date().toISOString();
    delete doc.syncedAt;
    delete doc.pending;
    delete doc.conflicts;
    validateDocument(doc);
    sha=await save({doc,sha});
    undoable=token && {token,id:body.id,sha,previous:job,deletedAt,until:performance.now()+11000};
  }
  if (seq===readNumber && ready) {
    current={doc,sha};
    status(doc);
  }
  return {today,jobs:[...map.values()],people:doc.people ?? [],token};
}
