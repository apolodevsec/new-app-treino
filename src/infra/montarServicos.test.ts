import { RelogioFalso } from '../dominio/comum/Relogio';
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
    bd.fechar();
  });
});
