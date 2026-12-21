/**
 * RT02: um dia do calendário local, no formato `YYYY-MM-DD`.
 * Comparar strings neste formato equivale a comparar as datas.
 */
export type DataISO = string;

const FORMATO = /^(\d{4})-(\d{2})-(\d{2})$/;

function partes(data: DataISO): [number, number, number] | null {
  const m = FORMATO.exec(data);
  if (!m) return null;
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

function doisDigitos(n: number): string {
  return String(n).padStart(2, '0');
}

export const DataCalendario = {
  ehValida(data: string): boolean {
    const p = partes(data);
    if (!p) return false;
    const [ano, mes, dia] = p;
    const d = new Date(ano, mes - 1, dia);
    return d.getFullYear() === ano && d.getMonth() === mes - 1 && d.getDate() === dia;
  },

  deDate(d: Date): DataISO {
    return `${d.getFullYear()}-${doisDigitos(d.getMonth() + 1)}-${doisDigitos(d.getDate())}`;
  },

  comparar(a: DataISO, b: DataISO): number {
    return a < b ? -1 : a > b ? 1 : 0;
  },

  /** Anos completos entre `nascimento` e `referencia`. Ambas devem ser válidas. */
  idadeEmAnos(nascimento: DataISO, referencia: DataISO): number {
    const [an, mn, dn] = partes(nascimento)!;
    const [ar, mr, dr] = partes(referencia)!;
    const jaFezAniversario = mr > mn || (mr === mn && dr >= dn);
    return ar - an - (jaFezAniversario ? 0 : 1);
  },
};
