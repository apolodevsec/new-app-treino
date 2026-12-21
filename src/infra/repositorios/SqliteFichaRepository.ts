import { Ficha, ItemFicha } from '../../dominio/ficha/Ficha';
import { FichaRepository } from '../../dominio/ficha/FichaRepository';
import { BancoDados } from '../banco/BancoDados';

interface LinhaFicha {
  id: string;
  usuario_id: string;
  nome: string;
  criado_em: number;
}

interface LinhaItem {
  ficha_id: string;
  exercicio_id: string;
  series_alvo: number;
  reps_alvo: number;
}

export class SqliteFichaRepository implements FichaRepository {
  constructor(private readonly bd: BancoDados) {}

  async listar(usuarioId: string): Promise<Ficha[]> {
    const fichas = await this.bd.consultar<LinhaFicha>(
      'SELECT id, usuario_id, nome, criado_em FROM ficha WHERE usuario_id = ?',
      [usuarioId],
    );
    const itens = await this.bd.consultar<LinhaItem>(
      `SELECT i.ficha_id, i.exercicio_id, i.series_alvo, i.reps_alvo
       FROM item_ficha i JOIN ficha f ON f.id = i.ficha_id
       WHERE f.usuario_id = ? ORDER BY i.ficha_id, i.ordem`,
      [usuarioId],
    );
    return fichas.map((f) => montar(f, itens));
  }

  async buscar(id: string): Promise<Ficha | null> {
    const [ficha] = await this.bd.consultar<LinhaFicha>(
      'SELECT id, usuario_id, nome, criado_em FROM ficha WHERE id = ?',
      [id],
    );
    if (!ficha) return null;
    const itens = await this.bd.consultar<LinhaItem>(
      `SELECT ficha_id, exercicio_id, series_alvo, reps_alvo
       FROM item_ficha WHERE ficha_id = ? ORDER BY ordem`,
      [id],
    );
    return montar(ficha, itens);
  }

  async salvar(f: Ficha): Promise<void> {
    await this.bd.transacao(async (tx) => {
      await tx.executar(
        `INSERT INTO ficha (id, usuario_id, nome, criado_em) VALUES (?, ?, ?, ?)
         ON CONFLICT (id) DO UPDATE SET nome = excluded.nome`,
        [f.id, f.usuarioId, f.nome, f.criadoEmMs],
      );
      await tx.executar('DELETE FROM item_ficha WHERE ficha_id = ?', [f.id]);
      for (const [ordem, item] of f.itens.entries()) {
        await tx.executar(
          `INSERT INTO item_ficha (id, ficha_id, exercicio_id, ordem, series_alvo, reps_alvo)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [`${f.id}:${ordem}`, f.id, item.exercicioId, ordem, item.seriesAlvo, item.repsAlvo],
        );
      }
    });
  }

  async apagar(id: string): Promise<void> {
    await this.bd.executar('DELETE FROM ficha WHERE id = ?', [id]);
  }
}

function montar(f: LinhaFicha, itens: LinhaItem[]): Ficha {
  return {
    id: f.id,
    usuarioId: f.usuario_id,
    nome: f.nome,
    criadoEmMs: f.criado_em,
    itens: itens
      .filter((i) => i.ficha_id === f.id)
      .map((i): ItemFicha => ({
        exercicioId: i.exercicio_id,
        seriesAlvo: i.series_alvo,
        repsAlvo: i.reps_alvo,
      })),
  };
}
