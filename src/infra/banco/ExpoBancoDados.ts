import * as SQLite from 'expo-sqlite';

import { BancoDados, PRAGMAS_AO_ABRIR, ValorSql } from './BancoDados';

type Conexao = SQLite.SQLiteDatabase;

/** Implementação de BancoDados para o app, com expo-sqlite. Não roda no Jest. */
export class ExpoBancoDados implements BancoDados {
  private constructor(private readonly db: Conexao) {}

  static async abrir(nome = 'app-treino.db'): Promise<ExpoBancoDados> {
    const db = await SQLite.openDatabaseAsync(nome);
    await db.execAsync(PRAGMAS_AO_ABRIR);
    return new ExpoBancoDados(db);
  }

  async executar(sql: string, params: ValorSql[] = []): Promise<void> {
    await this.db.runAsync(sql, params);
  }

  async executarScript(sql: string): Promise<void> {
    await this.db.execAsync(sql);
  }

  consultar<T>(sql: string, params: ValorSql[] = []): Promise<T[]> {
    return this.db.getAllAsync<T>(sql, params);
  }

  async transacao<T>(tarefa: (bd: BancoDados) => Promise<T>): Promise<T> {
    let valor!: T;
    await this.db.withExclusiveTransactionAsync(async (txn) => {
      valor = await tarefa(new ExpoBancoDados(txn));
    });
    return valor;
  }
}
