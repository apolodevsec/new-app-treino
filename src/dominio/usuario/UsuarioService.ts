import { GeradorId } from '../comum/GeradorId';
import { Relogio } from '../comum/Relogio';
import { erro, ok, Resultado } from '../comum/Resultado';
import { DadosPerfil, Usuario, validarPerfil } from './Usuario';
import { UsuarioRepository } from './UsuarioRepository';

export class UsuarioService {
  constructor(
    private readonly repo: UsuarioRepository,
    private readonly relogio: Relogio,
    private readonly gerarId: GeradorId,
  ) {}

  /** RN01: sem perfil, o app abre na criação de perfil. */
  async existePerfil(): Promise<boolean> {
    return (await this.repo.obter()) !== null;
  }

  obter(): Promise<Usuario | null> {
    return this.repo.obter();
  }

  async criar(dados: DadosPerfil): Promise<Resultado<Usuario>> {
    if (await this.existePerfil()) return erro('PERFIL_JA_EXISTE');
    const validado = validarPerfil(dados, this.relogio.hoje());
    if (!validado.ok) return validado;
    const usuario: Usuario = {
      id: this.gerarId(),
      ...validado.valor,
      criadoEmMs: this.relogio.agoraMs(),
    };
    await this.repo.salvar(usuario);
    return ok(usuario);
  }

  async editar(dados: DadosPerfil): Promise<Resultado<Usuario>> {
    const atual = await this.repo.obter();
    if (!atual) return erro('PERFIL_INEXISTENTE');
    const validado = validarPerfil(dados, this.relogio.hoje());
    if (!validado.ok) return validado;
    const usuario: Usuario = { ...atual, ...validado.valor };
    await this.repo.salvar(usuario);
    return ok(usuario);
  }

  /** RN05: a confirmação é feita pela tela antes de chamar. */
  async apagar(): Promise<Resultado<void>> {
    const atual = await this.repo.obter();
    if (!atual) return erro('PERFIL_INEXISTENTE');
    await this.repo.apagar(atual.id);
    return ok(undefined);
  }
}
