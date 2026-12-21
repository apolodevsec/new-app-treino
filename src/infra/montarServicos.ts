import { gerarId } from '../dominio/comum/GeradorId';
import { Relogio } from '../dominio/comum/Relogio';
import { CATALOGO_PADRAO } from '../dominio/exercicio/catalogoPadrao';
import { ExercicioService } from '../dominio/exercicio/ExercicioService';
import { PesoService } from '../dominio/peso/PesoService';
import { UsuarioService } from '../dominio/usuario/UsuarioService';
import { BancoDados } from './banco/BancoDados';
import { Migrador } from './banco/Migrador';
import { MIGRACOES } from './banco/migracoes';
import { SeedCatalogo } from './banco/SeedCatalogo';
import { SqliteExercicioRepository } from './repositorios/SqliteExercicioRepository';
import { SqlitePesoRepository } from './repositorios/SqlitePesoRepository';
import { SqliteUsuarioRepository } from './repositorios/SqliteUsuarioRepository';

export interface Servicos {
  usuario: UsuarioService;
  peso: PesoService;
  exercicio: ExercicioService;
}

/** Raiz de composição: migra o banco, semeia o catálogo e liga serviços aos repositórios. */
export async function montarServicos(bd: BancoDados, relogio: Relogio): Promise<Servicos> {
  await new Migrador(MIGRACOES).migrar(bd);
  await new SeedCatalogo(CATALOGO_PADRAO).executar(bd);
  const usuarios = new SqliteUsuarioRepository(bd);
  return {
    usuario: new UsuarioService(usuarios, relogio, gerarId),
    peso: new PesoService(new SqlitePesoRepository(bd), usuarios, relogio, gerarId),
    exercicio: new ExercicioService(new SqliteExercicioRepository(bd), usuarios, gerarId),
  };
}
