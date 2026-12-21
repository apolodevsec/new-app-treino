import { Usuario } from '../../dominio/usuario/Usuario';
import { NodeBancoDados } from '../../testes/NodeBancoDados';
import { Migrador } from '../banco/Migrador';
import { MIGRACOES } from '../banco/migracoes';
import { SqliteUsuarioRepository } from './SqliteUsuarioRepository';

const USUARIO: Usuario = {
  id: 'u1',
  nome: 'Robson',
  dataNascimento: '1990-05-10',
  alturaCm: 175,
  criadoEmMs: 1766300000000,
};

describe('SqliteUsuarioRepository', () => {
  let bd: NodeBancoDados;
  let repo: SqliteUsuarioRepository;

  beforeEach(async () => {
    bd = NodeBancoDados.abrirEmMemoria();
    await new Migrador(MIGRACOES).migrar(bd);
    repo = new SqliteUsuarioRepository(bd);
  });
  afterEach(() => bd.fechar());

  it('devolve null sem perfil', async () => {
    expect(await repo.obter()).toBeNull();
  });

  it('grava e lê o perfil', async () => {
    await repo.salvar(USUARIO);
    expect(await repo.obter()).toEqual(USUARIO);
  });

  it('grava altura ausente como null', async () => {
    await repo.salvar({ ...USUARIO, alturaCm: null });
    expect((await repo.obter())?.alturaCm).toBeNull();
  });

  it('salvar de novo atualiza o mesmo perfil', async () => {
    await repo.salvar(USUARIO);
    await repo.salvar({ ...USUARIO, nome: 'Rob', alturaCm: 180 });
    expect(await repo.obter()).toEqual({ ...USUARIO, nome: 'Rob', alturaCm: 180 });
    expect(await bd.consultar('SELECT id FROM usuario')).toHaveLength(1);
  });

  it('apagar remove o perfil e os dados ligados a ele (RN05)', async () => {
    await repo.salvar(USUARIO);
    await bd.executar(
      "INSERT INTO registro_peso (id, usuario_id, data, peso_g) VALUES ('p1', 'u1', '2026-12-21', 80000)",
    );
    await bd.executar(
      "INSERT INTO exercicio (id, usuario_id, nome, chave_nome, grupo_muscular, padrao) VALUES ('meu', 'u1', 'Meu', 'meu', 'peito', 0)",
    );
    await bd.executar(
      "INSERT INTO exercicio (id, usuario_id, nome, chave_nome, grupo_muscular, padrao) VALUES ('supino-reto-barra', NULL, 'Supino reto com barra', 'supino reto com barra', 'peito', 1)",
    );

    await repo.apagar('u1');

    expect(await repo.obter()).toBeNull();
    expect(await bd.consultar('SELECT id FROM registro_peso')).toEqual([]);
    expect(await bd.consultar('SELECT id FROM exercicio')).toEqual([{ id: 'supino-reto-barra' }]);
  });
});
