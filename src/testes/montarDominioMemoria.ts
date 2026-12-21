import { NormalizadorTexto } from '../dominio/comum/NormalizadorTexto';
import { RelogioFalso } from '../dominio/comum/Relogio';
import { Exercicio, GrupoMuscular } from '../dominio/exercicio/Exercicio';
import { ExercicioService } from '../dominio/exercicio/ExercicioService';
import { FichaService } from '../dominio/ficha/FichaService';
import { ExercicioRepositoryMemoria } from './ExercicioRepositoryMemoria';
import { FichaRepositoryMemoria } from './FichaRepositoryMemoria';
import { UsuarioRepositoryMemoria } from './UsuarioRepositoryMemoria';

export function exercicioPadrao(id: string, nome: string, grupo: GrupoMuscular): Exercicio {
  return {
    id,
    usuarioId: null,
    nome,
    chaveNome: NormalizadorTexto.chave(nome),
    grupo,
    padrao: true,
    arquivado: false,
  };
}

/** Serviços reais sobre repositórios em memória, com perfil criado. Para testes de tela. */
export async function montarDominioMemoria(exercicios: Exercicio[]) {
  const usuarios = new UsuarioRepositoryMemoria();
  await usuarios.salvar({
    id: 'u1',
    nome: 'Ana',
    dataNascimento: '1990-01-01',
    alturaCm: null,
    criadoEmMs: 0,
  });
  const relogio = new RelogioFalso(new Date(2026, 11, 21, 9));
  const exercicioRepo = new ExercicioRepositoryMemoria(exercicios);
  const fichaRepo = new FichaRepositoryMemoria();
  let n = 0;
  const gerarId = () => `id${++n}`;
  return {
    relogio,
    usuarios,
    exercicioRepo,
    fichaRepo,
    exercicioService: new ExercicioService(exercicioRepo, usuarios, gerarId),
    fichaService: new FichaService(fichaRepo, exercicioRepo, usuarios, relogio, gerarId),
  };
}
