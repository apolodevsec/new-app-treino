import { ExercicioPadrao } from '../../dominio/exercicio/catalogoPadrao';
import { NodeBancoDados } from '../../testes/NodeBancoDados';
import { Migrador } from './Migrador';
import { MIGRACOES } from './migracoes';
import { SeedCatalogo } from './SeedCatalogo';

interface Linha {
  id: string;
  usuario_id: string | null;
  nome: string;
  chave_nome: string;
  grupo_muscular: string;
  padrao: number;
}

async function linhas(bd: NodeBancoDados): Promise<Linha[]> {
  return bd.consultar<Linha>(
    'SELECT id, usuario_id, nome, chave_nome, grupo_muscular, padrao FROM exercicio ORDER BY id',
  );
}

const CATALOGO: ExercicioPadrao[] = [
  { id: 'elevacao-lateral', nome: 'Elevação lateral', grupo: 'ombros' },
  { id: 'supino-reto-barra', nome: 'Supino reto com barra', grupo: 'peito' },
];

describe('SeedCatalogo', () => {
  let bd: NodeBancoDados;
  beforeEach(async () => {
    bd = NodeBancoDados.abrirEmMemoria();
    await new Migrador(MIGRACOES).migrar(bd);
  });
  afterEach(() => bd.fechar());

  it('insere os exercícios padrão sem dono e com a chave do nome', async () => {
    await new SeedCatalogo(CATALOGO).executar(bd);
    expect(await linhas(bd)).toEqual([
      {
        id: 'elevacao-lateral',
        usuario_id: null,
        nome: 'Elevação lateral',
        chave_nome: 'elevacao lateral',
        grupo_muscular: 'ombros',
        padrao: 1,
      },
      {
        id: 'supino-reto-barra',
        usuario_id: null,
        nome: 'Supino reto com barra',
        chave_nome: 'supino reto com barra',
        grupo_muscular: 'peito',
        padrao: 1,
      },
    ]);
  });

  it('rodar duas vezes dá o mesmo resultado', async () => {
    await new SeedCatalogo(CATALOGO).executar(bd);
    const antes = await linhas(bd);
    await new SeedCatalogo(CATALOGO).executar(bd);
    expect(await linhas(bd)).toEqual(antes);
  });

  it('insere os novos e atualiza nome e grupo dos existentes', async () => {
    await new SeedCatalogo(CATALOGO).executar(bd);
    await new SeedCatalogo([
      { id: 'elevacao-lateral', nome: 'Elevação lateral com halteres', grupo: 'ombros' },
      { id: 'supino-reto-barra', nome: 'Supino reto com barra', grupo: 'peito' },
      { id: 'rosca-martelo', nome: 'Rosca martelo', grupo: 'biceps' },
    ]).executar(bd);

    const resultado = await linhas(bd);
    expect(resultado.map((l) => l.id)).toEqual([
      'elevacao-lateral',
      'rosca-martelo',
      'supino-reto-barra',
    ]);
    expect(resultado[0]).toMatchObject({
      nome: 'Elevação lateral com halteres',
      chave_nome: 'elevacao lateral com halteres',
    });
  });

  it('não toca nos exercícios do usuário', async () => {
    await bd.executar(
      "INSERT INTO usuario (id, nome, data_nascimento, criado_em) VALUES ('u1', 'Ana', '1990-01-01', 0)",
    );
    await bd.executar(
      `INSERT INTO exercicio (id, usuario_id, nome, chave_nome, grupo_muscular, padrao, arquivado)
       VALUES ('meu', 'u1', 'Supino reto com barra', 'supino reto com barra', 'peito', 0, 1)`,
    );

    await new SeedCatalogo(CATALOGO).executar(bd);

    const [meu] = await bd.consultar('SELECT * FROM exercicio WHERE id = ?', ['meu']);
    expect(meu).toMatchObject({ usuario_id: 'u1', padrao: 0, arquivado: 1 });
  });
});
