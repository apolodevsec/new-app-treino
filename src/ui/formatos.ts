/** Conversões entre o que a tela mostra e o que o domínio recebe. Sem validação de regra. */

/** Mantém só dígitos (até 8) e insere as barras de DD/MM/AAAA. */
export function mascararData(texto: string): string {
  const d = texto.replace(/\D/g, '').slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}

/** `DD/MM/AAAA` → `AAAA-MM-DD`; vazio se o formato não estiver completo. */
export function dataBrParaIso(texto: string): string {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : '';
}

/** Campo numérico opcional: vazio vira null; texto inválido vira NaN. */
export function textoParaInteiroOuNulo(texto: string): number | null {
  const t = texto.trim();
  return t === '' ? null : Number(t);
}

/** Campo decimal obrigatório, com vírgula ou ponto: vazio ou inválido vira NaN. */
export function textoParaDecimal(texto: string): number {
  const t = texto.trim().replace(',', '.');
  return /^\d+(\.\d+)?$/.test(t) ? Number(t) : Number.NaN;
}

function umaCasa(kg: number): string {
  return kg.toFixed(1).replace('.', ',');
}

/** RT04: gramas → "80,5" (kg com uma casa decimal). */
export function formatarKg(gramas: number): string {
  return umaCasa(gramas / 1000);
}

/** Variação em gramas → "+0,5 kg", "-1,3 kg" ou "0,0 kg". */
export function formatarVariacaoKg(gramas: number): string {
  const sinal = gramas > 0 ? '+' : gramas < 0 ? '-' : '';
  return `${sinal}${formatarKg(Math.abs(gramas))} kg`;
}

/** `AAAA-MM-DD` → `DD/MM/AAAA`. */
export function dataIsoParaBr(data: string): string {
  const [ano, mes, dia] = data.split('-');
  return `${dia}/${mes}/${ano}`;
}
