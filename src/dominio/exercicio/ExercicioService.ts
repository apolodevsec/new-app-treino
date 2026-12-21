import { GeradorId } from '../comum/GeradorId';
import { NormalizadorTexto } from '../comum/NormalizadorTexto';
import { erro, ok, Resultado } from '../comum/Resultado';
import { UsuarioRepository } from '../usuario/UsuarioRepository';
import {
  compararExercicios,
  DadosNovoExercicio,
  Exercicio,
  GrupoMuscular,
  validarNovoExercicio,
} from './Exercicio';
import { ExercicioRepository } from './ExercicioRepository';

export interface FiltroExercicios {
  busca?: string;
  grupo?: GrupoMuscular;
}

export type ResultadoRemocao = 'apagado' | 'arquivado';

export class ExercicioService {
  constructor(
    private readonly repo: ExercicioRepository,
    private readonly usuarios: UsuarioRepository,
    private readonly gerarId: GeradorId,
  ) {}

  /** Catálogo visível: padrão + próprios não arquivados, por grupo e nome. */
  async listar(filtro: FiltroExercicios = {}): Promise<Exercicio[]> {
    const usuario = await this.usuarios.obter();
    const chaveBusca = NormalizadorTexto.chave(filtro.busca ?? '');
    return (await this.repo.listar(usuario?.id ?? null))
      .filter((e) => !e.arquivado)
      .filter((e) => !filtro.grupo || e.grupo === filtro.grupo)
      .filter((e) => e.chaveNome.includes(chaveBusca))
      .sort(compararExercicios);
  }

  /** RN12: nome único pela chave entre padrão e próprios (inclusive arquivados). */
  async criar(dados: DadosNovoExercicio): Promise<Resultado<Exercicio>> {
    const usuario = await this.usuarios.obter();
    if (!usuario) return erro('PERFIL_INEXISTENTE');
    const validado = validarNovoExercicio(dados);
    if (!validado.ok) return validado;

    const existentes = await this.repo.listar(usuario.id);
    const igual = existentes.find((e) => e.chaveNome === validado.valor.chaveNome);
    if (igual) return erro('NOME_DUPLICADO', { nome: igual.nome });

    const exercicio: Exercicio = {
      id: this.gerarId(),
      usuarioId: usuario.id,
      ...validado.valor,
      padrao: false,
      arquivado: false,
    };
    await this.repo.salvar(exercicio);
    return ok(exercicio);
  }

  /**
   * RN13: padrão não sai; próprio em ficha precisa sair da ficha antes;
   * próprio já usado em sessão é arquivado; os demais são apagados.
   */
  async remover(id: string): Promise<Resultado<ResultadoRemocao>> {
    const usuario = await this.usuarios.obter();
    const exercicio = await this.repo.buscar(id);
    if (!exercicio) return erro('EXERCICIO_INEXISTENTE');
    if (exercicio.padrao) return erro('EXERCICIO_PADRAO_PROTEGIDO');
    if (!usuario || exercicio.usuarioId !== usuario.id) return erro('EXERCICIO_INEXISTENTE');
    if (await this.repo.usadoEmFicha(id)) return erro('EXERCICIO_EM_FICHA');

    if (await this.repo.usadoEmSessao(id)) {
      await this.repo.salvar({ ...exercicio, arquivado: true });
      return ok('arquivado');
    }
    await this.repo.apagar(id);
    return ok('apagado');
  }
}
