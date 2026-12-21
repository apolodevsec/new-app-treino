export type ValorSql = string | number | null;

/**
 * Fachada mínima sobre o SQLite, para que repositórios, migrações e seed
 * rodem igual no app (ExpoBancoDados) e no Jest (NodeBancoDados).
 */
export interface BancoDados {
  /** Executa um comando com parâmetros posicionais (`?`). */
  executar(sql: string, params?: ValorSql[]): Promise<void>;
  /** Executa vários comandos separados por `;`, sem parâmetros (migrações). */
  executarScript(sql: string): Promise<void>;
  consultar<T>(sql: string, params?: ValorSql[]): Promise<T[]>;
  /** Tudo dentro de `tarefa` é confirmado junto ou desfeito se ela lançar. */
  transacao<T>(tarefa: (bd: BancoDados) => Promise<T>): Promise<T>;
}

/** Executado logo ao abrir, fora de transação (o SQLite ignora este PRAGMA dentro de uma). */
export const PRAGMAS_AO_ABRIR = 'PRAGMA foreign_keys = ON;';
