import { Exercicio } from './Exercicio';

export interface ExercicioRepository {
  /** Padrão + todos os próprios do usuário (inclusive arquivados). Sem usuário, só padrão. */
  listar(usuarioId: string | null): Promise<Exercicio[]>;
  buscar(id: string): Promise<Exercicio | null>;
  /** Insere ou atualiza pelo id. */
  salvar(exercicio: Exercicio): Promise<void>;
  apagar(id: string): Promise<void>;
  usadoEmSessao(id: string): Promise<boolean>;
  usadoEmFicha(id: string): Promise<boolean>;
}
