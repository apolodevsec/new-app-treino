import { erro, ok } from './Resultado';

describe('Resultado (RT05)', () => {
  it('ok embrulha o valor', () => {
    expect(ok(42)).toEqual({ ok: true, valor: 42 });
  });

  it('erro embrulha um ErroDominio com código e dados', () => {
    expect(erro('NOME_DUPLICADO', { nome: 'Supino' })).toEqual({
      ok: false,
      erro: { codigo: 'NOME_DUPLICADO', dados: { nome: 'Supino' } },
    });
  });

  it('erro sem dados usa objeto vazio', () => {
    expect(erro('PERFIL_INEXISTENTE')).toEqual({
      ok: false,
      erro: { codigo: 'PERFIL_INEXISTENTE', dados: {} },
    });
  });
});
