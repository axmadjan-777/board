import { stages, submitted } from './stages.mjs';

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
const invalid = 'Не удалось прочитать данные доски. Проверьте синхронизацию с Mac';
const moscowDate = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Moscow', year: 'numeric', month: '2-digit', day: '2-digit',
});

let credential = '';
let ready = false;
let prefetched;
let undoable;
let displayed = new Map();
let readNumber = 0;

function guard(ok, message = invalid) {
  if (!ok) throw new Error(message);
}

function clearSession() {
  ready = false;
  credential = '';
  prefetched = undoable = undefined;
  displayed.clear();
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
  if (res.status === 409 || res.status === 422) throw new Error(mismatch);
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
const isStatus = status => typeof status === 'string' && Object.hasOwn(stages,status);
const isIdentity = identity => typeof identity === 'string' && /^[0-9a-f]{64}$/.test(identity);
const optionalText = v => v == null || typeof v === 'string';

function validateJob(j) {
  guard(j && isId(j.id) && isStatus(j.status) && isIdentity(j.identity));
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
  guard(doc?.schema === 1 && Array.isArray(doc.jobs) && Array.isArray(doc.pending) && Array.isArray(doc.conflicts));
  doc.jobs.forEach(validateJob);
  guard(new Set(doc.jobs.map(j=>j.id)).size === doc.jobs.length);
  for (const op of doc.pending) {
    guard(op && typeof op.op === 'string' && isId(op.id) && isStatus(op.to));
  }
  for (const op of doc.conflicts) {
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

async function store({doc,sha}, undoTime) {
  await checkRepository();
  if (undoTime !== undefined) {
    const age=Date.now()-undoTime;
    guard(age>=0 && age<11000,'Срок отмены истёк. Выберите нужный статус вручную');
  }
  await api(file,{message:'Update board',branch:'main',sha,content:encode(doc),author,committer:author});
}

function project(job, op) {
  guard(job && job.status === op.status && job.identity === op.identity, mismatch);
  guard(isStatus(op.to) && op.to !== job.status && isDate(op.date), 'Проверьте статус и дату');
  const first = !job.sent && submitted.includes(op.to);
  if (first) guard(op.confirmed === true && isDate(op.applied) && op.applied <= op.date
    && (op.to !== 'Applied' || op.applied === op.date), 'Подтвердите дату отправки отклика');
  const sent = submitted.includes(op.to) || (job.sent && op.to === 'Discarded');
  const applied = sent ? (first ? op.applied : job.applied) : '';
  guard(!applied || applied <= op.date, 'Дата события раньше отклика');
  return {...job, status:op.to, sent, applied, event:op.to === 'Applied' ? applied : op.date, outcome:''};
}

function projection(doc) {
  const map = new Map(doc.jobs.map(j=>[j.id,j]));
  for (const op of doc.pending) map.set(op.id,project(map.get(op.id),op));
  return map;
}

function status(doc, projected) {
  const label = $('#cloud-state');
  const n = doc.pending.length, c = doc.conflicts.length;
  label.textContent = c ? 'Конфликты · '+c : n ? 'В очереди на Mac · '+n : 'Сохранено в GitHub';
  label.dataset.kind = c ? 'conflicts' : n ? 'pending' : 'saved';
  const synced = new Date(doc.syncedAt);
  $('#cloud-time').textContent = Number.isFinite(+synced)
    ? 'Последняя запись с Mac · '+synced.toLocaleString('ru-RU',{dateStyle:'short',timeStyle:'short'})
    : 'Время записи с Mac неизвестно';
  const records = $('#cloud-records');
  records.replaceChildren();
  for (const item of [...doc.conflicts,...doc.pending]) {
    const job = projected.get(item.id);
    const line = document.createElement('li');
    const card = document.createElement('strong');
    card.textContent = job ? job.company + ' · ' + job.role : isId(item.id) ? 'Вакансия №'+item.id : 'Операция';
    const desc = document.createElement('p');
    line.append(card,desc);
    if (doc.conflicts.includes(item)) {
      desc.textContent = 'Не применено'+(isStatus(item.to)?' «'+stages[item.to]+'»':'')+'. '+(item.reason || 'Запись изменилась');
      const acknowledge = document.createElement('button');
      acknowledge.type='button';
      acknowledge.textContent='Убрать уведомление';
      acknowledge.onclick=async()=>{
        acknowledge.disabled=true;
        try {
          const fresh=await load();
          const left=fresh.doc.conflicts.filter(c=>c.op!==item.op);
          if (left.length!==fresh.doc.conflicts.length) {
            fresh.doc.conflicts=left;
            await store(fresh);
          }
          $('#cloud-dialog').close();
          $('#refresh').click();
        } catch(e) {
          desc.textContent=e.message;
          acknowledge.disabled=false;
        }
      };
      line.append(acknowledge);
    } else {
      desc.textContent = 'Ждёт синхронизации · '+stages[item.to];
    }
    records.append(line);
  }
  $('#cloud-note').hidden = !n;
}

function mountControls() {
  const tools = document.createElement('div');
  tools.className='cloud-tools';
  tools.innerHTML='<button id="cloud-state" type="button" aria-live="polite" title="Синхронизация">GitHub</button><button type="button" id="cloud-out">Выйти</button>';
  $('.top .spacer').after(tools);
  const detail = document.createElement('dialog');
  detail.id='cloud-dialog';
  detail.innerHTML='<h2>Синхронизация</h2><p id="cloud-time"></p><p id="cloud-note">Переносы сохранены в GitHub. Журнал обновится, когда Mac будет в сети.</p><ul id="cloud-records"></ul><div class="actions"><button type="button">Закрыть</button></div>';
  document.body.append(detail);
  detail.querySelector('.actions button').onclick=()=>detail.close();
  $('#cloud-state').onclick=()=>detail.showModal();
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
    <form autocomplete="off">
      <div class="brand"></div>
      <label for="board-key">Токен GitHub</label>
      <input id="board-key" type="password" placeholder="github_pat_…" autocomplete="off" spellcheck="false" autocapitalize="off" required>
      <p class="login-error" role="alert" hidden></p>
      <button type="submit">Открыть доску</button>
      <p class="login-memory">После перезагрузки токен нужно ввести снова.</p>
      <div class="login-help">
        <a target="_blank" rel="noopener noreferrer">Создать токен в GitHub ↗</a>
        <p>В <strong>Only select repositories</strong> выберите только <strong>board-store</strong>. Для <strong>Contents</strong> укажите <strong>Read and write</strong>.</p>
      </div>
    </form>`;
  gate.querySelector('.brand').append(...Array.from($('header .brand').children,el=>el.cloneNode(true)));
  gate.querySelector('a').href=issueToken;
  const form = gate.querySelector('form');
  const input = gate.querySelector('input');
  const error = gate.querySelector('.login-error');
  const button = gate.querySelector('button');
  return new Promise(resolve=>{
    form.onsubmit=async e=>{
      e.preventDefault();
      if (button.disabled) return;
      button.disabled=input.disabled=true;
      error.hidden=true;
      button.textContent='Проверяю доступ…';
      try {
        credential=input.value.trim();
        input.value='';
        guard(/^github_pat_[a-zA-Z0-9_]+$/.test(credential),'Нужен fine-grained токен GitHub');
        const user=await api('/user');
        guard(user.id===ownerId && user.login===owner,'Доступ только для владельца доски');
        prefetched=await load();
        projection(prefetched.doc);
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
        button.disabled=input.disabled=false;
        input.focus();
      }
    };
  });
}

// Keep canonical jobs intact. The Mac applies queued moves using the tracker CLI.
export async function request(path,body) {
  guard(ready,'Войдите заново');
  const seq=++readNumber;
  const state=(path==='/jobs' && prefetched) || await load();
  prefetched=undefined;
  const {doc}=state;
  let map=projection(doc);
  let token, created, undoTime;
  const today=moscowDate.format(new Date());
  if (path==='/move') {
    const job=map.get(body.id);
    const prior=displayed.get(body.id);
    guard(job && prior && body.status===job.status && body.identity===job.identity &&
      ['identity','status','event','applied','sent'].every(k=>job[k]===prior[k]),mismatch);
    if (body.undo) {
      const last=doc.pending.at(-1);
      guard(undoable && undoable.op===body.undo && undoable.id===body.id &&
        last?.op===body.undo && last.id===body.id && last.createdAt===undoable.created,
        'Отмена недоступна. Выберите нужный статус вручную');
      undoTime=Date.parse(last.createdAt);
      doc.pending.pop();
    } else {
      const {id,status,identity,to,date,confirmed,applied}=body;
      guard(typeof crypto.randomUUID==='function','Обновите браузер для переноса карточек');
      guard(isDate(date) && date<=today,'Выберите сегодняшнюю или прошедшую дату');
      created=new Date().toISOString();
      const op = {op:crypto.randomUUID(),id,status,identity,to,date,confirmed:confirmed===true,
        ...(applied && {applied}),createdAt:created};
      project(job,op);
      doc.pending.push(op);
      token=op.op;
    }
    map=projection(doc);
    await store(state,undoTime);
    if (created && Date.now()-Date.parse(created)>=11000) token=undefined;
    undoable=token && {op:token,id:body.id,created};
  }
  if (seq===readNumber && ready) {
    displayed=map;
    status(doc,map);
  }
  return {today,jobs:[...map.values()],token};
}
