import { CATALOGO_PADRAO } from '../../dominio/exercicio/catalogoPadrao';
import { Ficha } from '../../dominio/ficha/Ficha';
import { NodeBancoDados } from '../../testes/NodeBancoDados';
import { Migrador } from '../banco/Migrador';
import { MIGRACOES } from '../banco/migracoes';
import { SeedCatalogo } from '../banco/SeedCatalogo';
import { SqliteFichaRepository } from './SqliteFichaRepository';
import { SqliteUsuarioRepository } from './SqliteUsuarioRepository';

const TREINO_A: Ficha = {
  id: 'f1',
  usuarioId: 'u1',
  nome: 'Treino A',
  criadoEmMs: 1000,
  itens: [
    { exercicioId: 'supino-reto-barra', seriesAlvo: 4, repsAlvo: 8 },
    { exercicioId: 'remada-baixa-polia', seriesAlvo: 3, repsAlvo: 12 },
    { exercicioId: 'rosca-martelo', seriesAlvo: 3, repsAlvo: 10 },
  ],
};

describe('SqliteFichaRepository', () => {
  let bd: NodeBancoDados;
  let repo: SqliteFichaRepository;

  beforeEach(async () => {
    bd = NodeBancoDados.abrirEmMemoria();
    await new Migrador(MIGRACOES).migrar(bd);
    await new SeedCatalogo(CATALOGO_PADRAO).executar(bd);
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
    repo = new SqliteFichaRepository(bd);
  });
  afterEach(() => bd.fechar());

  it('grava e lê a ficha com os itens na ordem (RN16)', async () => {
    await repo.salvar(TREINO_A);
    expect(await repo.buscar('f1')).toEqual(TREINO_A);
    expect(await repo.buscar('nada')).toBeNull();
  });

  it('lista só as fichas do usuário, com os itens', async () => {
    await repo.salvar(TREINO_A);
    await repo.salvar({ ...TREINO_A, id: 'f2', usuarioId: 'u2', nome: 'Outra' });
    await repo.salvar({
      ...TREINO_A,
      id: 'f3',
      nome: 'Treino B',
      itens: [{ exercicioId: 'prancha', seriesAlvo: 3, repsAlvo: 1 }],
    });

    const fichas = await repo.listar('u1');
    expect(fichas.map((f) => [f.id, f.itens.length]).sort()).toEqual([
      ['f1', 3],
      ['f3', 1],
    ]);
    expect(fichas.find((f) => f.id === 'f1')).toEqual(TREINO_A);
  });

  it('salvar de novo substitui nome e itens', async () => {
    await repo.salvar(TREINO_A);
    const editada: Ficha = {
      ...TREINO_A,
      nome: 'Treino A2',
      itens: [
        { exercicioId: 'rosca-martelo', seriesAlvo: 4, repsAlvo: 12 },
        { exercicioId: 'supino-reto-barra', seriesAlvo: 5, repsAlvo: 5 },
      ],
    };
    await repo.salvar(editada);

    expect(await repo.buscar('f1')).toEqual(editada);
    expect(await bd.consultar('SELECT id FROM item_ficha')).toHaveLength(2);
  });

  it('não grava nada se um item falhar (transação)', async () => {
    const quebrada: Ficha = {
      ...TREINO_A,
      itens: [...TREINO_A.itens, { exercicioId: 'nao-existe', seriesAlvo: 3, repsAlvo: 10 }],
    };
    await expect(repo.salvar(quebrada)).rejects.toThrow(/FOREIGN KEY/);
    expect(await repo.buscar('f1')).toBeNull();
    expect(await bd.consultar('SELECT id FROM item_ficha')).toEqual([]);
  });

  it('apagar remove a ficha e os itens, mas mantém as sessões (RN17)', async () => {
    await repo.salvar(TREINO_A);
    await bd.executar(
      `INSERT INTO sessao (id, usuario_id, ficha_id, nome_ficha, inicio_ms, fuso_min, status)
       VALUES ('s1', 'u1', 'f1', 'Treino A', 0, -180, 'finalizada')`,
    );

    await repo.apagar('f1');

    expect(await repo.buscar('f1')).toBeNull();
    expect(await bd.consultar('SELECT id FROM item_ficha')).toEqual([]);
    expect(await bd.consultar('SELECT ficha_id, nome_ficha FROM sessao')).toEqual([
      { ficha_id: null, nome_ficha: 'Treino A' },
    ]);
  });
});
