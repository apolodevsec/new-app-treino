import { CodigoErro, ErroDominio } from '../dominio/comum/Resultado';

type Dados = Record<string, unknown>;

/** RT05: a tela traduz o código do erro numa mensagem. */
const mensagens: Record<CodigoErro, (d: Dados) => string> = {
  NOME_OBRIGATORIO: () => 'Informe o nome.',
  NOME_TAMANHO_INVALIDO: (d) =>
    d.min === 1
      ? `O nome deve ter até ${d.max} caracteres.`
      : `O nome deve ter de ${d.min} a ${d.max} caracteres.`,
  NOME_DUPLICADO: (d) =>
    typeof d.nome === 'string' ? `Já existe “${d.nome}”.` : 'Já existe um item com esse nome.',
  DATA_INVALIDA: () => 'Informe uma data válida no formato DD/MM/AAAA.',
  DATA_NO_FUTURO: () => 'A data não pode estar no futuro.',
  IDADE_FORA_DA_FAIXA: (d) => `A idade deve ficar entre ${d.min} e ${d.max} anos.`,
  ALTURA_FORA_DA_FAIXA: (d) => `A altura deve ficar entre ${d.min} e ${d.max} cm.`,
  PERFIL_JA_EXISTE: () => 'Já existe um perfil neste aparelho.',
  PERFIL_INEXISTENTE: () => 'Nenhum perfil encontrado.',
  PESO_FORA_DA_FAIXA: (d) => `O peso deve ficar entre ${kg(d.min)} e ${kg(d.max)} kg.`,
  PESO_INVALIDO: () => 'Informe o peso em kg, com no máximo uma casa decimal (ex.: 72,5).',
  GRUPO_INVALIDO: () => 'Escolha um grupo muscular.',
  EXERCICIO_INEXISTENTE: () => 'Exercício não encontrado.',
  EXERCICIO_PADRAO_PROTEGIDO: () => 'Exercícios do catálogo padrão não podem ser removidos.',
  EXERCICIO_EM_FICHA: () => 'Este exercício está em uma ficha. Tire-o das fichas antes de remover.',
  FICHA_INEXISTENTE: () => 'Ficha não encontrada.',
  FICHA_SEM_EXERCICIOS: () => 'Adicione pelo menos 1 exercício à ficha.',
  SERIES_FORA_DA_FAIXA: (d) => `${d.exercicio}: as séries devem ficar entre ${d.min} e ${d.max}.`,
  REPS_FORA_DA_FAIXA: (d) => `${d.exercicio}: as repetições devem ficar entre ${d.min} e ${d.max}.`,
};

function kg(valor: unknown): string {
  return Number(valor).toFixed(1).replace('.', ',');
}

export const MensagensErro = {
  mensagens,

  traduzir(erro: ErroDominio): string {
    return mensagens[erro.codigo](erro.dados);
  },

  falhaInesperada(): string {
    return 'Algo deu errado. Tente de novo.';
  },
};
