import { Ficha } from './Ficha';

export interface FichaRepository {
  listar(usuarioId: string): Promise<Ficha[]>;
  buscar(id: string): Promise<Ficha | null>;
  /** Insere ou atualiza pelo id, substituindo todos os itens na ordem dada. */
  salvar(ficha: Ficha): Promise<void>;
  /** Sessões já registradas ficam (ficha_id vira null, RN17). */
  apagar(id: string): Promise<void>;
}
