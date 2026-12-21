import { BancoDados } from './BancoDados';

export interface Migracao {
  /** Começa em 1 e sobe de 1 em 1. */
  versao: number;
  sql: string;
}

/**
 * Lê `PRAGMA user_version`, aplica numa transação as migrações que faltam
 * e grava a nova versão. Se uma falhar, nada é aplicado.
 */
export class Migrador {
  constructor(private readonly migracoes: readonly Migracao[]) {
    migracoes.forEach((m, i) => {
      if (m.versao !== i + 1) {
        throw new Error(`Migrações fora de ordem: posição ${i} tem versão ${m.versao}`);
      }
    });
  }

  /** Devolve as versões aplicadas nesta chamada. */
  async migrar(bd: BancoDados): Promise<number[]> {
    return bd.transacao(async (tx) => {
      const [linha] = await tx.consultar<{ user_version: number }>('PRAGMA user_version');
      const atual = linha?.user_version ?? 0;
      const pendentes = this.migracoes.filter((m) => m.versao > atual);
      for (const m of pendentes) {
        await tx.executarScript(m.sql);
      }
      const ultima = pendentes.at(-1);
      if (ultima) {
        // PRAGMA não aceita parâmetros; a versão é um inteiro validado no construtor.
        await tx.executarScript(`PRAGMA user_version = ${ultima.versao}`);
      }
      return pendentes.map((m) => m.versao);
    });
  }
}
