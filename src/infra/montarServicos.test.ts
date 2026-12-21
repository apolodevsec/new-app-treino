import { RelogioFalso } from '../dominio/comum/Relogio';
import { CATALOGO_PADRAO } from '../dominio/exercicio/catalogoPadrao';
import { NodeBancoDados } from '../testes/NodeBancoDados';
import { montarServicos } from './montarServicos';

describe('montarServicos', () => {
  it('migra o banco e entrega serviços ligados ao SQLite', async () => {
    const bd = NodeBancoDados.abrirEmMemoria();
    const relogio = new RelogioFalso(new Date(2026, 11, 21));

    const servicos = await montarServicos(bd, relogio);

    expect(await servicos.usuario.existePerfil()).toBe(false);
    const r = await servicos.usuario.criar({ nome: 'Ana', dataNascimento: '1990-01-01' });
    expect(r.ok).toBe(true);
    expect(await bd.consultar('SELECT nome FROM usuario')).toEqual([{ nome: 'Ana' }]);

    const p = await servicos.peso.registrar({ pesoKg: 70.5 });
    expect(p.ok).toBe(true);
    expect(await bd.consultar('SELECT data, peso_g FROM registro_peso')).toEqual([
      { data: '2026-12-21', peso_g: 70500 },
    ]);

    const e = await servicos.exercicio.criar({ nome: 'Pullover', grupo: 'costas' });
    expect(e.ok).toBe(true);

    const f = await servicos.ficha.salvar({
      nome: 'Treino A',
      itens: [{ exercicioId: e.ok ? e.valor.id : '', seriesAlvo: 3, repsAlvo: 10 }],
    });
    expect(f.ok).toBe(true);
    expect(await servicos.ficha.listar()).toEqual([
      { id: expect.any(String), nome: 'Treino A', quantidadeExercicios: 1 },
    ]);
    bd.fechar();
  });

  it('semeia o catálogo padrão a cada abertura, sem duplicar (RN11)', async () => {
    const bd = NodeBancoDados.abrirEmMemoria();
    const relogio = new RelogioFalso(new Date(2026, 11, 21));

    await montarServicos(bd, relogio);
    const servicos = await montarServicos(bd, relogio);

    const catalogo = await servicos.exercicio.listar();
    expect(catalogo.length).toBe(CATALOGO_PADRAO.length);
    expect(catalogo.every((e) => e.padrao)).toBe(true);
    bd.fechar();
  });
});
