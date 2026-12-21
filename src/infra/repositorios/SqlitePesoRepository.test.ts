import { NodeBancoDados } from '../../testes/NodeBancoDados';
import { Migrador } from '../banco/Migrador';
import { MIGRACOES } from '../banco/migracoes';
import { SqlitePesoRepository } from './SqlitePesoRepository';
import { SqliteUsuarioRepository } from './SqliteUsuarioRepository';

describe('SqlitePesoRepository', () => {
  let bd: NodeBancoDados;
  let repo: SqlitePesoRepository;

  beforeEach(async () => {
    bd = NodeBancoDados.abrirEmMemoria();
    await new Migrador(MIGRACOES).migrar(bd);
    const usuarios = new SqliteUsuarioRepository(bd);
    for (const id of ['u1', 'u2']) {
      await usuarios.salvar({
        id,
        nome: id,
        dataNascimento: '1990-01-01',
        alturaCm: null,
        criadoEmMs: 0,
      });
    }
    repo = new SqlitePesoRepository(bd);
  });
  afterEach(() => bd.fechar());

  it('grava e lista os registros do usuário', async () => {
    await repo.salvar({ id: 'p1', usuarioId: 'u1', data: '2026-12-01', pesoG: 80000 });
    await repo.salvar({ id: 'p2', usuarioId: 'u1', data: '2026-12-02', pesoG: 79500 });
    await repo.salvar({ id: 'p3', usuarioId: 'u2', data: '2026-12-01', pesoG: 60000 });

    expect(await repo.listar('u1')).toEqual([
      { id: 'p2', usuarioId: 'u1', data: '2026-12-02', pesoG: 79500 },
      { id: 'p1', usuarioId: 'u1', data: '2026-12-01', pesoG: 80000 },
    ]);
  });

  it('busca pelo dia', async () => {
    await repo.salvar({ id: 'p1', usuarioId: 'u1', data: '2026-12-01', pesoG: 80000 });
    expect(await repo.buscarPorData('u1', '2026-12-01')).toEqual({
      id: 'p1',
      usuarioId: 'u1',
      data: '2026-12-01',
      pesoG: 80000,
    });
    expect(await repo.buscarPorData('u1', '2026-12-02')).toBeNull();
    expect(await repo.buscarPorData('u2', '2026-12-01')).toBeNull();
  });

  it('salvar com o mesmo id atualiza o peso (RN08)', async () => {
    await repo.salvar({ id: 'p1', usuarioId: 'u1', data: '2026-12-01', pesoG: 80000 });
    await repo.salvar({ id: 'p1', usuarioId: 'u1', data: '2026-12-01', pesoG: 79000 });
    expect(await repo.listar('u1')).toEqual([
      { id: 'p1', usuarioId: 'u1', data: '2026-12-01', pesoG: 79000 },
    ]);
  });
});
