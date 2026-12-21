import Database from 'better-sqlite3';

import { BancoDados, PRAGMAS_AO_ABRIR, ValorSql } from '../infra/banco/BancoDados';

/** Implementação de BancoDados para o Jest, com better-sqlite3 em memória. */
export class NodeBancoDados implements BancoDados {
  private constructor(private readonly db: Database.Database) {}

  static abrirEmMemoria(): NodeBancoDados {
    const db = new Database(':memory:');
    db.exec(PRAGMAS_AO_ABRIR);
    return new NodeBancoDados(db);
  }

  async executar(sql: string, params: ValorSql[] = []): Promise<void> {
    this.db.prepare(sql).run(...params);
  }

  async executarScript(sql: string): Promise<void> {
    this.db.exec(sql);
  }

  async consultar<T>(sql: string, params: ValorSql[] = []): Promise<T[]> {
    return this.db.prepare(sql).all(...params) as T[];
  }

  async transacao<T>(tarefa: (bd: BancoDados) => Promise<T>): Promise<T> {
    if (this.db.inTransaction) return tarefa(this);
    this.db.exec('BEGIN');
    try {
      const valor = await tarefa(this);
      this.db.exec('COMMIT');
      return valor;
    } catch (e) {
      this.db.exec('ROLLBACK');
      throw e;
    }
  }

  fechar(): void {
    this.db.close();
  }
}
