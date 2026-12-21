import { NormalizadorTexto } from '../comum/NormalizadorTexto';
import { erro, ok, Resultado } from '../comum/Resultado';

/** Ordem de exibição dos grupos. Os valores são gravados no banco: não renomeie. */
export const GRUPOS_MUSCULARES = [
  'peito',
  'costas',
  'ombros',
  'biceps',
  'triceps',
  'antebraco',
  'abdomen',
  'quadriceps',
  'posteriores',
  'gluteos',
  'panturrilha',
  'corpo_inteiro',
] as const;

export type GrupoMuscular = (typeof GRUPOS_MUSCULARES)[number];

export function ehGrupoMuscular(valor: string): valor is GrupoMuscular {
  return (GRUPOS_MUSCULARES as readonly string[]).includes(valor);
}

export const LIMITES_EXERCICIO = { nome: { min: 2, max: 60 } } as const;

export interface Exercicio {
  id: string;
  /** null nos exercícios padrão, que não pertencem a nenhum perfil. */
  usuarioId: string | null;
  nome: string;
  /** Chave de unicidade (RT01). */
  chaveNome: string;
  grupo: GrupoMuscular;
  padrao: boolean;
  /** Próprio já usado em sessão e removido pelo usuário (RN13). */
  arquivado: boolean;
}

export interface DadosNovoExercicio {
  nome: string;
  grupo: string;
}

/** RN12 (sem a unicidade, que depende do catálogo e fica no serviço). */
export function validarNovoExercicio(
  dados: DadosNovoExercicio,
): Resultado<{ nome: string; chaveNome: string; grupo: GrupoMuscular }> {
  const nome = NormalizadorTexto.normalizar(dados.nome);
  if (nome.length === 0) return erro('NOME_OBRIGATORIO');
  const { min, max } = LIMITES_EXERCICIO.nome;
  if (nome.length < min || nome.length > max) return erro('NOME_TAMANHO_INVALIDO', { min, max });
  if (!ehGrupoMuscular(dados.grupo)) return erro('GRUPO_INVALIDO');
  return ok({ nome, chaveNome: NormalizadorTexto.chave(nome), grupo: dados.grupo });
}

/** Por grupo (na ordem de GRUPOS_MUSCULARES) e depois pela chave do nome. */
export function compararExercicios(a: Exercicio, b: Exercicio): number {
  const g = GRUPOS_MUSCULARES.indexOf(a.grupo) - GRUPOS_MUSCULARES.indexOf(b.grupo);
  if (g !== 0) return g;
  return a.chaveNome < b.chaveNome ? -1 : a.chaveNome > b.chaveNome ? 1 : 0;
}
