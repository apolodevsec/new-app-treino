import { NormalizadorTexto } from '../comum/NormalizadorTexto';
import { GRUPOS_MUSCULARES, validarNovoExercicio } from './Exercicio';
import { CATALOGO_PADRAO } from './catalogoPadrao';

describe('CATALOGO_PADRAO (RN11)', () => {
  it('tem cerca de 50 exercícios', () => {
    expect(CATALOGO_PADRAO.length).toBeGreaterThanOrEqual(45);
    expect(CATALOGO_PADRAO.length).toBeLessThanOrEqual(60);
  });

  it('usa IDs fixos em texto, únicos e em kebab-case', () => {
    const ids = CATALOGO_PADRAO.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('tem nomes únicos pela chave de comparação (RT01)', () => {
    const chaves = CATALOGO_PADRAO.map((e) => NormalizadorTexto.chave(e.nome));
    expect(new Set(chaves).size).toBe(chaves.length);
  });

  it('segue as mesmas regras de nome e grupo dos exercícios do usuário', () => {
    for (const e of CATALOGO_PADRAO) {
      const r = validarNovoExercicio({ nome: e.nome, grupo: e.grupo });
      expect(r).toEqual({
        ok: true,
        valor: { nome: e.nome, chaveNome: expect.any(String), grupo: e.grupo },
      });
    }
  });

  it('cobre todos os grupos musculares', () => {
    const grupos = new Set(CATALOGO_PADRAO.map((e) => e.grupo));
    expect([...grupos].sort()).toEqual([...GRUPOS_MUSCULARES].sort());
  });
});
