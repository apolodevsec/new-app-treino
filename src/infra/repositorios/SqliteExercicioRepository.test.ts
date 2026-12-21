import { Exercicio } from '../../dominio/exercicio/Exercicio';
import { NodeBancoDados } from '../../testes/NodeBancoDados';
import { Migrador } from '../banco/Migrador';
import { MIGRACOES } from '../banco/migracoes';
import { SqliteExercicioRepository } from './SqliteExercicioRepository';
import { SqliteUsuarioRepository } from './SqliteUsuarioRepository';

const PADRAO: Exercicio = {
  id: 'supino-reto-barra',
  usuarioId: null,
  nome: 'Supino reto com barra',
  chaveNome: 'supino reto com barra',
  grupo: 'peito',
  padrao: true,
  arquivado: false,
};

const proprio = (id: string, usuarioId: string, nome: string): Exercicio => ({
  id,
  usuarioId,
  nome,
  chaveNome: nome.toLowerCase(),
  grupo: 'costas',
  padrao: false,
  arquivado: false,
});

describe('SqliteExercicioRepository', () => {
  let bd: NodeBancoDados;
  let repo: SqliteExercicioRepository;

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
    repo = new SqliteExercicioRepository(bd);
    await repo.salvar(PADRAO);
    await repo.salvar(proprio('e1', 'u1', 'Pullover'));
    await repo.salvar(proprio('e2', 'u2', 'Alheio'));
  });
  afterEach(() => bd.fechar());

  it('lista os padrão e os próprios do usuário', async () => {
    const ids = (await repo.listar('u1')).map((e) => e.id).sort();
    expect(ids).toEqual(['e1', 'supino-reto-barra']);
  });

  it('sem usuário lista só os padrão', async () => {
    expect((await repo.listar(null)).map((e) => e.id)).toEqual(['supino-reto-barra']);
  });

  it('lê com os tipos certos', async () => {
    expect(await repo.buscar('supino-reto-barra')).toEqual(PADRAO);
    expect(await repo.buscar('e1')).toEqual(proprio('e1', 'u1', 'Pullover'));
    expect(await repo.buscar('nada')).toBeNull();
  });

  it('salvar de novo atualiza (arquivar)', async () => {
    await repo.salvar({ ...proprio('e1', 'u1', 'Pullover'), arquivado: true });
    expect((await repo.buscar('e1'))?.arquivado).toBe(true);
  });

  it('o banco também recusa nome repetido do mesmo usuário (RN12)', async () => {
    await expect(repo.salvar(proprio('e3', 'u1', 'Pullover'))).rejects.toThrow(/UNIQUE/);
  });

  it('apaga', async () => {
    await repo.apagar('e1');
    expect(await repo.buscar('e1')).toBeNull();
  });

  it('diz se o exercício foi usado em sessão ou está em ficha', async () => {
    expect(await repo.usadoEmSessao('e1')).toBe(false);
    expect(await repo.usadoEmFicha('e1')).toBe(false);

    await bd.executar(
      `INSERT INTO sessao (id, usuario_id, nome_ficha, inicio_ms, fuso_min, status)
       VALUES ('s1', 'u1', 'Treino A', 0, -180, 'finalizada')`,
    );
    await bd.executar(
      `INSERT INTO serie_executada (id, sessao_id, exercicio_id, nome_exercicio, ordem, carga_g, reps)
       VALUES ('x1', 's1', 'e1', 'Pullover', 0, 20000, 10)`,
    );
    await bd.executar(
      "INSERT INTO ficha (id, usuario_id, nome, criado_em) VALUES ('f1', 'u1', 'Treino A', 0)",
    );
    await bd.executar(
      `INSERT INTO item_ficha (id, ficha_id, exercicio_id, ordem, series_alvo, reps_alvo)
       VALUES ('i1', 'f1', 'supino-reto-barra', 0, 3, 10)`,
    );

    expect(await repo.usadoEmSessao('e1')).toBe(true);
    expect(await repo.usadoEmFicha('e1')).toBe(false);
    expect(await repo.usadoEmFicha('supino-reto-barra')).toBe(true);
  });
});
