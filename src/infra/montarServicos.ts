import { gerarId } from '../dominio/comum/GeradorId';
import { Relogio } from '../dominio/comum/Relogio';
import { UsuarioService } from '../dominio/usuario/UsuarioService';
import { BancoDados } from './banco/BancoDados';
import { Migrador } from './banco/Migrador';
import { MIGRACOES } from './banco/migracoes';
import { SqliteUsuarioRepository } from './repositorios/SqliteUsuarioRepository';

export interface Servicos {
  usuario: UsuarioService;
}

/** Raiz de composição: migra o banco e liga serviços aos repositórios SQLite. */
export async function montarServicos(bd: BancoDados, relogio: Relogio): Promise<Servicos> {
  await new Migrador(MIGRACOES).migrar(bd);
  return {
    usuario: new UsuarioService(new SqliteUsuarioRepository(bd), relogio, gerarId),
  };
}
