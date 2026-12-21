import { PesoRepository } from '../../dominio/peso/PesoRepository';
import { RegistroPeso } from '../../dominio/peso/RegistroPeso';
import { BancoDados } from '../banco/BancoDados';

interface LinhaPeso {
  id: string;
  usuario_id: string;
  data: string;
  peso_g: number;
}

const COLUNAS = 'id, usuario_id, data, peso_g';

function paraRegistro(l: LinhaPeso): RegistroPeso {
  return { id: l.id, usuarioId: l.usuario_id, data: l.data, pesoG: l.peso_g };
}

export class SqlitePesoRepository implements PesoRepository {
  constructor(private readonly bd: BancoDados) {}

  async buscarPorData(usuarioId: string, data: string): Promise<RegistroPeso | null> {
    const [linha] = await this.bd.consultar<LinhaPeso>(
      `SELECT ${COLUNAS} FROM registro_peso WHERE usuario_id = ? AND data = ?`,
      [usuarioId, data],
    );
    return linha ? paraRegistro(linha) : null;
  }

  async salvar(r: RegistroPeso): Promise<void> {
    await this.bd.executar(
      `INSERT INTO registro_peso (${COLUNAS}) VALUES (?, ?, ?, ?)
       ON CONFLICT (id) DO UPDATE SET data = excluded.data, peso_g = excluded.peso_g`,
      [r.id, r.usuarioId, r.data, r.pesoG],
    );
  }

  async listar(usuarioId: string): Promise<RegistroPeso[]> {
    const linhas = await this.bd.consultar<LinhaPeso>(
      `SELECT ${COLUNAS} FROM registro_peso WHERE usuario_id = ? ORDER BY data DESC`,
      [usuarioId],
    );
    return linhas.map(paraRegistro);
  }
}
