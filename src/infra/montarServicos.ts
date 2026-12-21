import { gerarId } from '../dominio/comum/GeradorId';
import { Relogio } from '../dominio/comum/Relogio';
import { PesoService } from '../dominio/peso/PesoService';
import { UsuarioService } from '../dominio/usuario/UsuarioService';
import { BancoDados } from './banco/BancoDados';
import { Migrador } from './banco/Migrador';
import { MIGRACOES } from './banco/migracoes';
import { SqlitePesoRepository } from './repositorios/SqlitePesoRepository';
import { SqliteUsuarioRepository } from './repositorios/SqliteUsuarioRepository';

export interface Servicos {
  usuario: UsuarioService;
  peso: PesoService;
}

/** Raiz de composição: migra o banco e liga serviços aos repositórios SQLite. */
export async function montarServicos(bd: BancoDados, relogio: Relogio): Promise<Servicos> {
  await new Migrador(MIGRACOES).migrar(bd);
  const usuarios = new SqliteUsuarioRepository(bd);
  return {
    usuario: new UsuarioService(usuarios, relogio, gerarId),
    peso: new PesoService(new SqlitePesoRepository(bd), usuarios, relogio, gerarId),
  };
}
