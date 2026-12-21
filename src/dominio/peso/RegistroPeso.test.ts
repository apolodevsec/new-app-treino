import { calcularVariacoes, RegistroPeso, validarRegistroPeso } from './RegistroPeso';

const HOJE = '2026-12-21';

function codigo(pesoKg: number, data: string) {
  const r = validarRegistroPeso({ pesoKg, data }, HOJE);
  return r.ok ? null : r.erro.codigo;
}

describe('validarRegistroPeso (RF02)', () => {
  it('converte o peso para gramas (RT04)', () => {
    expect(validarRegistroPeso({ pesoKg: 80.5, data: '2026-12-20' }, HOJE)).toEqual({
      ok: true,
      valor: { pesoG: 80500, data: '2026-12-20' },
    });
  });

  describe('RN06 peso', () => {
    it('fica entre 20,0 e 400,0 kg', () => {
      expect(codigo(19.9, HOJE)).toBe('PESO_FORA_DA_FAIXA');
      expect(codigo(20, HOJE)).toBeNull();
      expect(codigo(400, HOJE)).toBeNull();
      expect(codigo(400.1, HOJE)).toBe('PESO_FORA_DA_FAIXA');
    });

    it('informa os limites no erro', () => {
      const r = validarRegistroPeso({ pesoKg: 10, data: HOJE }, HOJE);
      expect(r.ok ? null : r.erro.dados).toEqual({ min: 20, max: 400 });
    });

    it('tem no máximo uma casa decimal', () => {
      expect(codigo(80.55, HOJE)).toBe('PESO_INVALIDO');
    });

    it('precisa ser um número', () => {
      expect(codigo(Number.NaN, HOJE)).toBe('PESO_INVALIDO');
    });
  });

  describe('RN07 data', () => {
    it('precisa ser uma data válida', () => {
      expect(codigo(80, '2026-02-30')).toBe('DATA_INVALIDA');
    });

    it('não pode ser posterior a hoje', () => {
      expect(codigo(80, HOJE)).toBeNull();
      expect(codigo(80, '2026-12-22')).toBe('DATA_NO_FUTURO');
    });
  });
});

describe('calcularVariacoes (RN09)', () => {
  const reg = (data: string, pesoG: number): RegistroPeso => ({
    id: data,
    usuarioId: 'u1',
    data,
    pesoG,
  });

  it('ordena do mais novo para o mais antigo com a variação em relação ao anterior', () => {
    const itens = calcularVariacoes([
      reg('2026-12-01', 80000),
      reg('2026-12-20', 79200),
      reg('2026-12-10', 80500),
    ]);
    expect(itens.map((i) => [i.data, i.variacaoG])).toEqual([
      ['2026-12-20', -1300],
      ['2026-12-10', 500],
      ['2026-12-01', null],
    ]);
  });

  it('lista vazia fica vazia', () => {
    expect(calcularVariacoes([])).toEqual([]);
  });
});
