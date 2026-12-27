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
export const groups = [['Evaluated'], ['Applied'], ['Responded', 'Assessment', 'Interview', 'Offer', 'Hired'], ['Rejected', 'SKIP', 'Discarded']];
