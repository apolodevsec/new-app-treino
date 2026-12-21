import { Usuario } from '../dominio/usuario/Usuario';
import { UsuarioRepository } from '../dominio/usuario/UsuarioRepository';

export class UsuarioRepositoryMemoria implements UsuarioRepository {
  private usuario: Usuario | null = null;
  readonly apagados: string[] = [];

  async obter(): Promise<Usuario | null> {
    return this.usuario ? { ...this.usuario } : null;
  }

  async salvar(usuario: Usuario): Promise<void> {
    this.usuario = { ...usuario };
  }

  async apagar(id: string): Promise<void> {
    if (this.usuario?.id === id) this.usuario = null;
    this.apagados.push(id);
  }
}
