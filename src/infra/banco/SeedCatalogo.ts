import { NormalizadorTexto } from '../../dominio/comum/NormalizadorTexto';
import { ExercicioPadrao } from '../../dominio/exercicio/catalogoPadrao';
import { BancoDados } from './BancoDados';

/**
 * RN11: upsert do catálogo padrão por ID, numa transação. Insere os novos, atualiza
 * nome e grupo dos existentes e nunca toca nos exercícios do usuário. Idempotente.
 */
export class SeedCatalogo {
  constructor(private readonly catalogo: readonly ExercicioPadrao[]) {}

  async executar(bd: BancoDados): Promise<void> {
    await bd.transacao(async (tx) => {
      for (const e of this.catalogo) {
        await tx.executar(
          `INSERT INTO exercicio (id, usuario_id, nome, chave_nome, grupo_muscular, padrao, arquivado)
           VALUES (?, NULL, ?, ?, ?, 1, 0)
           ON CONFLICT (id) DO UPDATE SET
             nome = excluded.nome,
             chave_nome = excluded.chave_nome,
             grupo_muscular = excluded.grupo_muscular
           WHERE exercicio.padrao = 1`,
          [e.id, e.nome, NormalizadorTexto.chave(e.nome), e.grupo],
        );
      }
    });
  }
}
