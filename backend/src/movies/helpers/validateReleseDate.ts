// helper para validar data de lançamento do filmes 
export function isOnOrAfterToday(dateLike: string | Date): boolean {
  const target = new Date(dateLike);
  const today = new Date();

  target.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);

  return target.getTime() >= today.getTime();
}

export function isBeforeToday(dateLike: string | Date): boolean {
  const target = new Date(dateLike);
  const today = new Date();
  target.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  return target.getTime() < today.getTime();
}
