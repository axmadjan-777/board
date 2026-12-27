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
