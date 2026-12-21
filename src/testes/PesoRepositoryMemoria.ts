import { PesoRepository } from '../dominio/peso/PesoRepository';
import { RegistroPeso } from '../dominio/peso/RegistroPeso';

export class PesoRepositoryMemoria implements PesoRepository {
  private readonly registros = new Map<string, RegistroPeso>();

  async buscarPorData(usuarioId: string, data: string): Promise<RegistroPeso | null> {
    for (const r of this.registros.values()) {
      if (r.usuarioId === usuarioId && r.data === data) return { ...r };
    }
    return null;
  }

  async salvar(registro: RegistroPeso): Promise<void> {
    this.registros.set(registro.id, { ...registro });
  }

  async listar(usuarioId: string): Promise<RegistroPeso[]> {
    return [...this.registros.values()]
      .filter((r) => r.usuarioId === usuarioId)
      .map((r) => ({ ...r }));
  }
}
