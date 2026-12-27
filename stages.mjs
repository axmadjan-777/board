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
export const groups = [['Evaluated'], ['Applied'], ['Responded', 'Assessment', 'Interview', 'Offer', 'Hired'], ['Rejected', 'SKIP', 'Discarded']];
