import { Exercicio } from '../dominio/exercicio/Exercicio';
import { ExercicioRepository } from '../dominio/exercicio/ExercicioRepository';

export class ExercicioRepositoryMemoria implements ExercicioRepository {
  private readonly exercicios = new Map<string, Exercicio>();
  private readonly emSessao = new Set<string>();
  private readonly emFicha = new Set<string>();

  constructor(iniciais: Exercicio[] = []) {
    for (const e of iniciais) this.exercicios.set(e.id, { ...e });
  }

  marcarUsoEmSessao(id: string): void {
    this.emSessao.add(id);
  }

  marcarUsoEmFicha(id: string): void {
    this.emFicha.add(id);
  }

  async listar(usuarioId: string | null): Promise<Exercicio[]> {
    return [...this.exercicios.values()]
      .filter((e) => e.padrao || (usuarioId !== null && e.usuarioId === usuarioId))
      .map((e) => ({ ...e }));
  }

  async buscar(id: string): Promise<Exercicio | null> {
    const e = this.exercicios.get(id);
    return e ? { ...e } : null;
  }

  async salvar(exercicio: Exercicio): Promise<void> {
    this.exercicios.set(exercicio.id, { ...exercicio });
  }

  async apagar(id: string): Promise<void> {
    this.exercicios.delete(id);
  }

  async usadoEmSessao(id: string): Promise<boolean> {
    return this.emSessao.has(id);
  }

  async usadoEmFicha(id: string): Promise<boolean> {
    return this.emFicha.has(id);
  }
}
