export const stages = {
  Evaluated: 'До отклика',
  Applied: 'Жду ответа',
  Responded: 'Ответили',
  Assessment: 'Тестовое',
  Interview: 'Интервью',
  Offer: 'Оффер',
  Hired: 'Оффер принят',
  Rejected: 'Отказ',
  SKIP: 'Пропущено',
  Discarded: 'Снято',
};
export const active = ['Applied', 'Responded', 'Assessment', 'Interview', 'Offer'];
export const submitted = [...active, 'Hired', 'Rejected'];
export const rejectionReasons = [
  'Выбрали другого кандидата',
  'Не подошёл опыт',
  'Не подошла локация',
  'Вакансию закрыли',
  'Причину не указали',
];
export const otherReason = 'Другое';
export const reasonLimit = 120;
export function normalizeReason(value) {
  if (typeof value !== 'string') return '';
  const reason = value.trim().replace(/\s+/gu, ' ');
  return reason !== otherReason && reason.length <= reasonLimit && !/\p{Cc}/u.test(reason) ? reason : '';
}

// Keep the immediate preview and the version written to GitHub identical.
export function withStatus(job, change) {
  const {to, date} = change;
  const sent = submitted.includes(to) || (job.sent && to === 'Discarded');
  const applied = sent ? (job.sent ? job.applied : change.applied) : '';
  const outcome = to === 'Rejected' ? normalizeReason(change.reason) : '';
  return {...job, status:to, sent, applied, event:to === 'Applied' ? applied : date, outcome};
}
export const groups = [['Evaluated'], ['Applied'], ['Responded', 'Assessment', 'Interview', 'Offer', 'Hired'], ['Rejected', 'SKIP', 'Discarded']];

export const invitationLabels = {
  unknown: 'Не проверено',
  not_sent: 'Не приглашал',
  pending: 'Жду принятия',
  accepted: 'В контактах',
  accepted_messaged: 'В контактах, уже общались',
  no_pending: 'Нет активного приглашения',
};
export const messageLabels = {
  not_sent: 'Не отправлено',
  sent: 'Отправлено',
  waiting: 'Жду ответа',
  replied: 'Ответили',
};

// LinkedIn can return regional hosts, a locale suffix, or encoded profile names.
export function profileKey(person) {
  try {
    const u = new URL(person.url);
    if (!/(^|\.)linkedin\.com$/i.test(u.hostname)) return '';
    const match = u.pathname.match(/^\/in\/([^/]+)/i);
    return match ? decodeURIComponent(match[1]).normalize('NFC').toLowerCase() : '';
  } catch { return ''; }
}

// A job always owns its contacts. Name alone is not enough to merge two people.
export function standaloneVisible(people, jobs) {
  const seen = new Set(jobs.flatMap(j => j.people).map(profileKey).filter(Boolean));
  return people.filter(p => {
    if (p.excluded) return false;
    const key = profileKey(p);
    if (key && seen.has(key)) return false;
    if (key) seen.add(key);
    return true;
  });
}

export function withStandalone(people, jobs, body, today) {
  const {before, status} = body.person ?? {};
  const record = people.find(p => JSON.stringify(p) === before);
  if (!record || !standaloneVisible(people, jobs).includes(record))
    throw new Error('Контакт изменился. Обновите доску и повторите');
  if (typeof status !== 'string' || !Object.hasOwn(invitationLabels, status) || status === record.contactStatus)
    throw new Error('Проверьте статус контакта');
  const next = {...record, contactStatus:status, checked:today};
  return people.map(p => p === record ? next : p);
}
export function isLinkedIn(p) {
  return p.status !== 'email' && !/^https?:\/\/t\.me\//i.test(p.url);
}
// A position alone is not a stable identifier if contacts were reordered.
export function contactKey(p) {
  return JSON.stringify([p.name, p.url, p.email, p.status, p.message, p.thread]);
}
export function withContact(job, change) {
  const {index, before, status, message} = change.contact ?? {};
  const person = Number.isSafeInteger(index) && job.people[index];
  if (!person || contactKey(person) !== before) {
    throw new Error('Контакт изменился. Обновите доску и повторите');
  }
  if (typeof status !== 'string' || typeof message !== 'string' ||
      (isLinkedIn(person) ? !Object.hasOwn(invitationLabels, status) : status !== person.status) ||
      (message !== '' && !Object.hasOwn(messageLabels, message))) {
    throw new Error('Проверьте статус контакта');
  }
  const updated = {...person, status};
  if (message) updated.message = message;
  else delete updated.message;
  if (isLinkedIn(person) && status === 'accepted' && message && message !== 'not_sent') updated.status = 'accepted_messaged';
  return {...job, people: job.people.map((p, i) => i === index ? updated : p)};
}
