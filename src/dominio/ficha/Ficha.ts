import { NormalizadorTexto } from '../comum/NormalizadorTexto';
import { erro, ok, Resultado } from '../comum/Resultado';
import { GrupoMuscular } from '../exercicio/Exercicio';

export const LIMITES_FICHA = {
  nome: { min: 1, max: 40 },
  seriesAlvo: { min: 1, max: 10 },
  repsAlvo: { min: 1, max: 50 },
} as const;

/** Exercício da ficha com séries e repetições-alvo. A ordem é a posição na lista (RN16). */
export interface ItemFicha {
  exercicioId: string;
  seriesAlvo: number;
  repsAlvo: number;
}

export interface Ficha {
  id: string;
  usuarioId: string;
  nome: string;
  criadoEmMs: number;
  itens: ItemFicha[];
}

/** Item com os dados do exercício, para exibir. */
export interface ItemFichaDetalhado extends ItemFicha {
  nomeExercicio: string;
  grupo: GrupoMuscular;
}

export interface FichaDetalhada extends Omit<Ficha, 'itens'> {
  itens: ItemFichaDetalhado[];
}

export interface ResumoFicha {
  id: string;
  nome: string;
  quantidadeExercicios: number;
}

function dentro(valor: number, { min, max }: { min: number; max: number }): boolean {
  return Number.isInteger(valor) && valor >= min && valor <= max;
}

/**
 * RN14 e RN15. Cada item traz o nome do exercício para o erro dizer qual é.
 * A existência dos exercícios e a unicidade do nome ficam no serviço.
 */
export function validarFicha(dados: {
  nome: string;
  itens: readonly (ItemFicha & { nomeExercicio: string })[];
}): Resultado<{ nome: string; chaveNome: string; itens: ItemFicha[] }> {
  const nome = NormalizadorTexto.normalizar(dados.nome);
  if (nome.length === 0) return erro('NOME_OBRIGATORIO');
  const lim = LIMITES_FICHA.nome;
  if (nome.length > lim.max) return erro('NOME_TAMANHO_INVALIDO', { min: lim.min, max: lim.max });

  if (dados.itens.length === 0) return erro('FICHA_SEM_EXERCICIOS');
  for (const item of dados.itens) {
    if (!dentro(item.seriesAlvo, LIMITES_FICHA.seriesAlvo)) {
      return erro('SERIES_FORA_DA_FAIXA', {
        exercicio: item.nomeExercicio,
        ...LIMITES_FICHA.seriesAlvo,
      });
    }
    if (!dentro(item.repsAlvo, LIMITES_FICHA.repsAlvo)) {
      return erro('REPS_FORA_DA_FAIXA', {
        exercicio: item.nomeExercicio,
        ...LIMITES_FICHA.repsAlvo,
      });
    }
  }

  return ok({
    nome,
    chaveNome: NormalizadorTexto.chave(nome),
    itens: dados.itens.map(({ exercicioId, seriesAlvo, repsAlvo }) => ({
      exercicioId,
      seriesAlvo,
      repsAlvo,
    })),
  });
}

/** RN16: devolve uma nova lista com o item de `de` movido para `para`. */
export function moverItem<T>(lista: readonly T[], de: number, para: number): T[] {
  const copia = [...lista];
  if (de < 0 || de >= copia.length || para < 0 || para >= copia.length) return copia;
  const [item] = copia.splice(de, 1);
  copia.splice(para, 0, item!);
  return copia;
}
