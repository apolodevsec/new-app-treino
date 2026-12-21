import { Usuario } from '../../dominio/usuario/Usuario';
import { UsuarioRepository } from '../../dominio/usuario/UsuarioRepository';
import { BancoDados } from '../banco/BancoDados';

interface LinhaUsuario {
  id: string;
  nome: string;
  data_nascimento: string;
  altura_cm: number | null;
  criado_em: number;
}

export class SqliteUsuarioRepository implements UsuarioRepository {
  constructor(private readonly bd: BancoDados) {}

  async obter(): Promise<Usuario | null> {
    const [linha] = await this.bd.consultar<LinhaUsuario>(
      'SELECT id, nome, data_nascimento, altura_cm, criado_em FROM usuario ORDER BY criado_em LIMIT 1',
    );
    if (!linha) return null;
    return {
      id: linha.id,
      nome: linha.nome,
      dataNascimento: linha.data_nascimento,
      alturaCm: linha.altura_cm,
      criadoEmMs: linha.criado_em,
    };
  }

  async salvar(u: Usuario): Promise<void> {
    await this.bd.executar(
      `INSERT INTO usuario (id, nome, data_nascimento, altura_cm, criado_em)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT (id) DO UPDATE SET
         nome = excluded.nome,
         data_nascimento = excluded.data_nascimento,
         altura_cm = excluded.altura_cm`,
      [u.id, u.nome, u.dataNascimento, u.alturaCm, u.criadoEmMs],
    );
  }

  async apagar(id: string): Promise<void> {
    await this.bd.executar('DELETE FROM usuario WHERE id = ?', [id]);
  }
}
