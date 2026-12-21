import { Ficha } from '../dominio/ficha/Ficha';
import { FichaRepository } from '../dominio/ficha/FichaRepository';

function copiar(f: Ficha): Ficha {
  return { ...f, itens: f.itens.map((i) => ({ ...i })) };
}

export class FichaRepositoryMemoria implements FichaRepository {
  private readonly fichas = new Map<string, Ficha>();

  async listar(usuarioId: string): Promise<Ficha[]> {
    return [...this.fichas.values()].filter((f) => f.usuarioId === usuarioId).map(copiar);
  }

  async buscar(id: string): Promise<Ficha | null> {
    const f = this.fichas.get(id);
    return f ? copiar(f) : null;
  }

  async salvar(ficha: Ficha): Promise<void> {
    this.fichas.set(ficha.id, copiar(ficha));
  }

  async apagar(id: string): Promise<void> {
    this.fichas.delete(id);
  }
}
