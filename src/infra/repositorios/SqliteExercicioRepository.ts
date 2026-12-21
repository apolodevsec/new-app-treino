import { Exercicio, GrupoMuscular } from '../../dominio/exercicio/Exercicio';
import { ExercicioRepository } from '../../dominio/exercicio/ExercicioRepository';
import { BancoDados } from '../banco/BancoDados';

interface LinhaExercicio {
  id: string;
  usuario_id: string | null;
  nome: string;
  chave_nome: string;
  grupo_muscular: string;
  padrao: number;
  arquivado: number;
}

const COLUNAS = 'id, usuario_id, nome, chave_nome, grupo_muscular, padrao, arquivado';

function paraExercicio(l: LinhaExercicio): Exercicio {
  return {
    id: l.id,
    usuarioId: l.usuario_id,
    nome: l.nome,
    chaveNome: l.chave_nome,
    grupo: l.grupo_muscular as GrupoMuscular,
    padrao: l.padrao === 1,
    arquivado: l.arquivado === 1,
  };
}

export class SqliteExercicioRepository implements ExercicioRepository {
  constructor(private readonly bd: BancoDados) {}

  async listar(usuarioId: string | null): Promise<Exercicio[]> {
    const linhas = await this.bd.consultar<LinhaExercicio>(
      `SELECT ${COLUNAS} FROM exercicio WHERE padrao = 1 OR usuario_id = ?`,
      [usuarioId],
    );
    return linhas.map(paraExercicio);
  }

  async buscar(id: string): Promise<Exercicio | null> {
    const [linha] = await this.bd.consultar<LinhaExercicio>(
      `SELECT ${COLUNAS} FROM exercicio WHERE id = ?`,
      [id],
    );
    return linha ? paraExercicio(linha) : null;
  }

  async salvar(e: Exercicio): Promise<void> {
    await this.bd.executar(
      `INSERT INTO exercicio (${COLUNAS}) VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (id) DO UPDATE SET
         nome = excluded.nome,
         chave_nome = excluded.chave_nome,
         grupo_muscular = excluded.grupo_muscular,
         arquivado = excluded.arquivado`,
      [e.id, e.usuarioId, e.nome, e.chaveNome, e.grupo, e.padrao ? 1 : 0, e.arquivado ? 1 : 0],
    );
  }

  async apagar(id: string): Promise<void> {
    await this.bd.executar('DELETE FROM exercicio WHERE id = ?', [id]);
  }

  async usadoEmSessao(id: string): Promise<boolean> {
    const linhas = await this.bd.consultar(
      'SELECT 1 FROM serie_executada WHERE exercicio_id = ? LIMIT 1',
      [id],
    );
    return linhas.length > 0;
  }

  async usadoEmFicha(id: string): Promise<boolean> {
    const linhas = await this.bd.consultar(
      'SELECT 1 FROM item_ficha WHERE exercicio_id = ? LIMIT 1',
      [id],
    );
    return linhas.length > 0;
  }
}
