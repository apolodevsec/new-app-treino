import { NodeBancoDados } from '../../testes/NodeBancoDados';
import { Migracao, Migrador } from './Migrador';
import { MIGRACOES } from './migracoes';

async function versao(bd: NodeBancoDados): Promise<number> {
  const [linha] = await bd.consultar<{ user_version: number }>('PRAGMA user_version');
  return linha!.user_version;
}

async function tabelas(bd: NodeBancoDados): Promise<string[]> {
  const linhas = await bd.consultar<{ name: string }>(
    "SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name",
  );
  return linhas.map((l) => l.name);
}

const V1: Migracao = { versao: 1, sql: 'CREATE TABLE a (id INTEGER PRIMARY KEY, nome TEXT);' };
const V2: Migracao = { versao: 2, sql: "ALTER TABLE a ADD COLUMN apelido TEXT DEFAULT 'x';" };

describe('Migrador', () => {
  let bd: NodeBancoDados;
  beforeEach(() => {
    bd = NodeBancoDados.abrirEmMemoria();
  });
  afterEach(() => bd.fechar());

  it('aplica todas as migrações num banco novo e grava a versão', async () => {
    const aplicadas = await new Migrador([V1, V2]).migrar(bd);
    expect(aplicadas).toEqual([1, 2]);
    expect(await versao(bd)).toBe(2);
  });

  it('aplica só as que faltam, preservando os dados', async () => {
    await new Migrador([V1]).migrar(bd);
    await bd.executar('INSERT INTO a (nome) VALUES (?)', ['Ana']);

    const aplicadas = await new Migrador([V1, V2]).migrar(bd);

    expect(aplicadas).toEqual([2]);
    expect(await bd.consultar('SELECT nome, apelido FROM a')).toEqual([
      { nome: 'Ana', apelido: 'x' },
    ]);
  });

  it('rodar de novo não faz nada', async () => {
    await new Migrador([V1, V2]).migrar(bd);
    expect(await new Migrador([V1, V2]).migrar(bd)).toEqual([]);
    expect(await versao(bd)).toBe(2);
  });

  it('desfaz tudo e mantém a versão se uma migração falhar', async () => {
    const quebrada: Migracao = {
      versao: 2,
      sql: 'CREATE TABLE b (id); INSERT INTO nada VALUES (1);',
    };
    await new Migrador([V1]).migrar(bd);

    await expect(new Migrador([V1, quebrada]).migrar(bd)).rejects.toThrow();

    expect(await versao(bd)).toBe(1);
    expect(await tabelas(bd)).toEqual(['a']);
  });

  it('recusa uma lista fora de ordem ou com buracos', () => {
    expect(() => new Migrador([V2, V1])).toThrow(/ordem/);
    expect(() => new Migrador([V2])).toThrow(/ordem/);
  });

  describe('migrações do app', () => {
    it('criam o esquema do MVP', async () => {
      await new Migrador(MIGRACOES).migrar(bd);
      expect(await tabelas(bd)).toEqual([
        'configuracao',
        'exercicio',
        'ficha',
        'item_ficha',
        'registro_peso',
        'serie_executada',
        'sessao',
        'usuario',
      ]);
    });

    it('mantêm as chaves estrangeiras ligadas', async () => {
      await new Migrador(MIGRACOES).migrar(bd);
      expect(await bd.consultar('PRAGMA foreign_keys')).toEqual([{ foreign_keys: 1 }]);
    });

    it('permitem só uma sessão em andamento por usuário (RN18)', async () => {
      await new Migrador(MIGRACOES).migrar(bd);
      await bd.executar(
        "INSERT INTO usuario (id, nome, data_nascimento, criado_em) VALUES ('u1', 'Ana', '1990-01-01', 0)",
      );
      const inserirSessao = (id: string, status: string) =>
        bd.executar(
          `INSERT INTO sessao (id, usuario_id, nome_ficha, inicio_ms, fuso_min, status)
           VALUES (?, 'u1', 'Treino A', 0, -180, ?)`,
          [id, status],
        );
      await inserirSessao('s1', 'finalizada');
      await inserirSessao('s2', 'em_andamento');
      await expect(inserirSessao('s3', 'em_andamento')).rejects.toThrow(/UNIQUE/);
    });

    it('recusam um registro de peso duplicado no mesmo dia (RN08)', async () => {
      await new Migrador(MIGRACOES).migrar(bd);
      await bd.executar(
        "INSERT INTO usuario (id, nome, data_nascimento, criado_em) VALUES ('u1', 'Ana', '1990-01-01', 0)",
      );
      const inserirPeso = (id: string) =>
        bd.executar(
          "INSERT INTO registro_peso (id, usuario_id, data, peso_g) VALUES (?, 'u1', '2026-12-21', 80000)",
          [id],
        );
      await inserirPeso('p1');
      await expect(inserirPeso('p2')).rejects.toThrow(/UNIQUE/);
    });
  });
});
