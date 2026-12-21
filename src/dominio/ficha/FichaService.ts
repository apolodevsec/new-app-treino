import { GeradorId } from '../comum/GeradorId';
import { NormalizadorTexto } from '../comum/NormalizadorTexto';
import { Relogio } from '../comum/Relogio';
import { erro, ok, Resultado } from '../comum/Resultado';
import { Exercicio } from '../exercicio/Exercicio';
import { ExercicioRepository } from '../exercicio/ExercicioRepository';
import { Usuario } from '../usuario/Usuario';
import { UsuarioRepository } from '../usuario/UsuarioRepository';
import { Ficha, FichaDetalhada, ItemFicha, ResumoFicha, validarFicha } from './Ficha';
import { FichaRepository } from './FichaRepository';

export interface DadosFicha {
  /** Ausente para criar; presente para editar. */
  id?: string;
  nome: string;
  itens: ItemFicha[];
}

export class FichaService {
  constructor(
    private readonly repo: FichaRepository,
    private readonly exercicios: ExercicioRepository,
    private readonly usuarios: UsuarioRepository,
    private readonly relogio: Relogio,
    private readonly gerarId: GeradorId,
  ) {}

  async listar(): Promise<ResumoFicha[]> {
    const usuario = await this.usuarios.obter();
    if (!usuario) return [];
    const fichas = await this.repo.listar(usuario.id);
    return fichas
      .map((f) => ({ f, chave: NormalizadorTexto.chave(f.nome) }))
      .sort((a, b) => (a.chave < b.chave ? -1 : a.chave > b.chave ? 1 : 0))
      .map(({ f }) => ({ id: f.id, nome: f.nome, quantidadeExercicios: f.itens.length }));
  }

  async obter(id: string): Promise<FichaDetalhada | null> {
    const usuario = await this.usuarios.obter();
    const ficha = await this.daUsuario(id, usuario);
    if (!ficha || !usuario) return null;
    const porId = await this.exerciciosPorId(usuario.id);
    return {
      ...ficha,
      itens: ficha.itens.map((item) => {
        const e = porId.get(item.exercicioId);
        return {
          ...item,
          nomeExercicio: e?.nome ?? '(exercício removido)',
          grupo: e?.grupo ?? 'corpo_inteiro',
        };
      }),
    };
  }

  /** RN14 a RN16. Cria sem `id`; edita com `id`. */
  async salvar(dados: DadosFicha): Promise<Resultado<Ficha>> {
    const usuario = await this.usuarios.obter();
    if (!usuario) return erro('PERFIL_INEXISTENTE');

    let atual: Ficha | null = null;
    if (dados.id !== undefined) {
      atual = await this.daUsuario(dados.id, usuario);
      if (!atual) return erro('FICHA_INEXISTENTE');
    }

    const porId = await this.exerciciosPorId(usuario.id);
    const itensComNome = [];
    for (const item of dados.itens) {
      const e = porId.get(item.exercicioId);
      if (!e || e.arquivado)
        return erro('EXERCICIO_INEXISTENTE', { exercicioId: item.exercicioId });
      itensComNome.push({ ...item, nomeExercicio: e.nome });
    }

    const validado = validarFicha({ nome: dados.nome, itens: itensComNome });
    if (!validado.ok) return validado;
    const { nome, chaveNome, itens } = validado.valor;

    const outras = (await this.repo.listar(usuario.id)).filter((f) => f.id !== atual?.id);
    const igual = outras.find((f) => NormalizadorTexto.chave(f.nome) === chaveNome);
    if (igual) return erro('NOME_DUPLICADO', { nome: igual.nome });

    const ficha: Ficha = {
      id: atual?.id ?? this.gerarId(),
      usuarioId: usuario.id,
      nome,
      criadoEmMs: atual?.criadoEmMs ?? this.relogio.agoraMs(),
      itens,
    };
    await this.repo.salvar(ficha);
    return ok(ficha);
  }

  /** RN17: as sessões já registradas guardam cópia dos nomes e não mudam. */
  async apagar(id: string): Promise<Resultado<void>> {
    const usuario = await this.usuarios.obter();
    const ficha = await this.daUsuario(id, usuario);
    if (!ficha) return erro('FICHA_INEXISTENTE');
    await this.repo.apagar(id);
    return ok(undefined);
  }

  private async daUsuario(id: string, usuario: Usuario | null): Promise<Ficha | null> {
    const ficha = await this.repo.buscar(id);
    return ficha && usuario && ficha.usuarioId === usuario.id ? ficha : null;
  }

  private async exerciciosPorId(usuarioId: string): Promise<Map<string, Exercicio>> {
    const lista = await this.exercicios.listar(usuarioId);
    return new Map(lista.map((e) => [e.id, e]));
  }
}
