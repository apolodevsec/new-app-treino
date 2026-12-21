import { moverItem, validarFicha } from './Ficha';

const supino = { exercicioId: 'supino', nomeExercicio: 'Supino', seriesAlvo: 3, repsAlvo: 10 };
const remada = { exercicioId: 'remada', nomeExercicio: 'Remada', seriesAlvo: 4, repsAlvo: 8 };

function codigo(...args: Parameters<typeof validarFicha>) {
  const r = validarFicha(...args);
  return r.ok ? null : r.erro.codigo;
}

describe('validarFicha (RF04)', () => {
  it('aceita uma ficha válida e normaliza o nome (RT01)', () => {
    expect(validarFicha({ nome: '  Treino   A ', itens: [supino, remada] })).toEqual({
      ok: true,
      valor: {
        nome: 'Treino A',
        chaveNome: 'treino a',
        itens: [
          { exercicioId: 'supino', seriesAlvo: 3, repsAlvo: 10 },
          { exercicioId: 'remada', seriesAlvo: 4, repsAlvo: 8 },
        ],
      },
    });
  });

  describe('RN14', () => {
    it('precisa de nome', () => {
      expect(codigo({ nome: '  ', itens: [supino] })).toBe('NOME_OBRIGATORIO');
    });

    it('o nome tem até 40 caracteres', () => {
      expect(codigo({ nome: 'A', itens: [supino] })).toBeNull();
      expect(codigo({ nome: 'a'.repeat(40), itens: [supino] })).toBeNull();
      expect(codigo({ nome: 'a'.repeat(41), itens: [supino] })).toBe('NOME_TAMANHO_INVALIDO');
    });

    it('precisa de pelo menos 1 exercício', () => {
      expect(codigo({ nome: 'Treino A', itens: [] })).toBe('FICHA_SEM_EXERCICIOS');
    });
  });

  describe('RN15', () => {
    it('séries-alvo de 1 a 10, inteiras', () => {
      const comSeries = (seriesAlvo: number) => ({
        nome: 'A',
        itens: [supino, { ...remada, seriesAlvo }],
      });
      expect(codigo(comSeries(1))).toBeNull();
      expect(codigo(comSeries(10))).toBeNull();
      expect(codigo(comSeries(0))).toBe('SERIES_FORA_DA_FAIXA');
      expect(codigo(comSeries(11))).toBe('SERIES_FORA_DA_FAIXA');
      expect(codigo(comSeries(2.5))).toBe('SERIES_FORA_DA_FAIXA');
      expect(codigo(comSeries(Number.NaN))).toBe('SERIES_FORA_DA_FAIXA');
    });

    it('repetições-alvo de 1 a 50, inteiras', () => {
      const comReps = (repsAlvo: number) => ({ nome: 'A', itens: [{ ...supino, repsAlvo }] });
      expect(codigo(comReps(1))).toBeNull();
      expect(codigo(comReps(50))).toBeNull();
      expect(codigo(comReps(0))).toBe('REPS_FORA_DA_FAIXA');
      expect(codigo(comReps(51))).toBe('REPS_FORA_DA_FAIXA');
    });

    it('o erro diz qual exercício e os limites', () => {
      const r = validarFicha({ nome: 'A', itens: [supino, { ...remada, seriesAlvo: 0 }] });
      expect(r.ok ? null : r.erro.dados).toEqual({ exercicio: 'Remada', min: 1, max: 10 });
    });
  });
});

describe('moverItem (RN16)', () => {
  it('move um item para outra posição', () => {
    expect(moverItem(['a', 'b', 'c'], 0, 2)).toEqual(['b', 'c', 'a']);
    expect(moverItem(['a', 'b', 'c'], 2, 0)).toEqual(['c', 'a', 'b']);
    expect(moverItem(['a', 'b', 'c'], 1, 0)).toEqual(['b', 'a', 'c']);
  });

  it('ignora movimentos para fora da lista', () => {
    expect(moverItem(['a', 'b'], 0, -1)).toEqual(['a', 'b']);
    expect(moverItem(['a', 'b'], 1, 2)).toEqual(['a', 'b']);
  });

  it('não altera a lista original', () => {
    const original = ['a', 'b'];
    moverItem(original, 0, 1);
    expect(original).toEqual(['a', 'b']);
  });
});
