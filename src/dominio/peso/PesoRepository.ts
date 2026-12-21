import { DataISO } from '../comum/DataCalendario';
import { RegistroPeso } from './RegistroPeso';

export interface PesoRepository {
  buscarPorData(usuarioId: string, data: DataISO): Promise<RegistroPeso | null>;
  /** Insere ou atualiza pelo id. */
  salvar(registro: RegistroPeso): Promise<void>;
  /** Todos os registros do usuário, em qualquer ordem. */
  listar(usuarioId: string): Promise<RegistroPeso[]>;
}
