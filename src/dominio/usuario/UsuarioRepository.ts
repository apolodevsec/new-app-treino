import { Usuario } from './Usuario';

export interface UsuarioRepository {
  /** O MVP tem um único perfil; devolve null se ainda não houver. */
  obter(): Promise<Usuario | null>;
  /** Insere ou atualiza pelo id. */
  salvar(usuario: Usuario): Promise<void>;
  /** Apaga o perfil e, por CASCADE, todos os dados ligados a ele (RN05). */
  apagar(id: string): Promise<void>;
}
