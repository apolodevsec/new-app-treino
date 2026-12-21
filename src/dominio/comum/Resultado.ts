/**
 * RT05: serviços devolvem Resultado em vez de lançar exceções para erros de regra.
 * Exceções ficam para falhas inesperadas (ex.: erro do banco).
 */
export type CodigoErro =
  | 'NOME_OBRIGATORIO'
  | 'NOME_TAMANHO_INVALIDO'
  | 'NOME_DUPLICADO'
  | 'DATA_INVALIDA'
  | 'DATA_NO_FUTURO'
  | 'IDADE_FORA_DA_FAIXA'
  | 'ALTURA_FORA_DA_FAIXA'
  | 'PERFIL_JA_EXISTE'
  | 'PERFIL_INEXISTENTE'
  | 'PESO_FORA_DA_FAIXA'
  | 'PESO_INVALIDO'
  | 'GRUPO_INVALIDO'
  | 'EXERCICIO_INEXISTENTE'
  | 'EXERCICIO_PADRAO_PROTEGIDO'
  | 'EXERCICIO_EM_FICHA'
  | 'FICHA_INEXISTENTE'
  | 'FICHA_SEM_EXERCICIOS'
  | 'SERIES_FORA_DA_FAIXA'
  | 'REPS_FORA_DA_FAIXA';

export interface ErroDominio {
  codigo: CodigoErro;
  dados: Record<string, unknown>;
}

export type Resultado<T> = { ok: true; valor: T } | { ok: false; erro: ErroDominio };

export function ok<T>(valor: T): Resultado<T> {
  return { ok: true, valor };
}

export function erro<T = never>(
  codigo: CodigoErro,
  dados: Record<string, unknown> = {},
): Resultado<T> {
  return { ok: false, erro: { codigo, dados } };
}
