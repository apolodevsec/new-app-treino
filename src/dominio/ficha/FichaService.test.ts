import { NormalizadorTexto } from '../comum/NormalizadorTexto';
import { RelogioFalso } from '../comum/Relogio';
import { ExercicioRepositoryMemoria } from '../../testes/ExercicioRepositoryMemoria';
import { FichaRepositoryMemoria } from '../../testes/FichaRepositoryMemoria';
import { UsuarioRepositoryMemoria } from '../../testes/UsuarioRepositoryMemoria';
import { Exercicio } from '../exercicio/Exercicio';
import { FichaService } from './FichaService';

const ex = (id: string, nome: string, extra: Partial<Exercicio> = {}): Exercicio => ({
  id,
  usuarioId: null,
  nome,
  chaveNome: NormalizadorTexto.chave(nome),
  grupo: 'peito',
  padrao: true,
  arquivado: false,
  ...extra,
});

async function montar({ comPerfil = true } = {}) {
  const usuarios = new UsuarioRepositoryMemoria();
  if (comPerfil) {
    await usuarios.salvar({
      id: 'u1',
      nome: 'Ana',
      dataNascimento: '1990-01-01',
      alturaCm: null,
      criadoEmMs: 0,
    });
  }
  const exercicios = new ExercicioRepositoryMemoria([
    ex('supino', 'Supino reto com barra'),
    ex('remada', 'Remada baixa na polia', { grupo: 'costas' }),
    ex('velho', 'Exercício arquivado', { usuarioId: 'u1', padrao: false, arquivado: true }),
    ex('alheio', 'De outra pessoa', { usuarioId: 'u2', padrao: false }),
  ]);
  const repo = new FichaRepositoryMemoria();
  const relogio = new RelogioFalso(new Date(2026, 11, 21, 9));
  let n = 0;
  const service = new FichaService(repo, exercicios, usuarios, relogio, () => `id${++n}`);
  return { service, repo, relogio };
}

const TREINO_A = {
  nome: 'Treino A',
  itens: [
    { exercicioId: 'supino', seriesAlvo: 4, repsAlvo: 8 },
    { exercicioId: 'remada', seriesAlvo: 3, repsAlvo: 12 },
  ],
};

describe('FichaService (RF04)', () => {
  describe('salvar (criar)', () => {
    it('cria a ficha com os itens na ordem dada (RN16)', async () => {
      const { service, relogio } = await montar();
      const r = await service.salvar(TREINO_A);
      expect(r).toEqual({
        ok: true,
        valor: {
          id: 'id1',
          usuarioId: 'u1',
          nome: 'Treino A',
          criadoEmMs: relogio.agoraMs(),
          itens: [
            { exercicioId: 'supino', seriesAlvo: 4, repsAlvo: 8 },
            { exercicioId: 'remada', seriesAlvo: 3, repsAlvo: 12 },
          ],
        },
      });
    });

    it('valida as regras da ficha (RN14)', async () => {
      const { service } = await montar();
      const r = await service.salvar({ nome: 'Treino A', itens: [] });
      expect(r.ok ? null : r.erro.codigo).toBe('FICHA_SEM_EXERCICIOS');
      expect(await service.listar()).toEqual([]);
    });

    it('cita o nome do exercício no erro de faixa (RN15)', async () => {
      const { service } = await montar();
      const r = await service.salvar({
        nome: 'A',
        itens: [{ exercicioId: 'remada', seriesAlvo: 3, repsAlvo: 99 }],
      });
      expect(r).toEqual({
        ok: false,
        erro: {
          codigo: 'REPS_FORA_DA_FAIXA',
          dados: { exercicio: 'Remada baixa na polia', min: 1, max: 50 },
        },
      });
    });

    it('recusa exercício inexistente, arquivado ou de outra pessoa', async () => {
      const { service } = await montar();
      for (const exercicioId of ['nao-existe', 'velho', 'alheio']) {
        const r = await service.salvar({
          nome: 'A',
          itens: [{ exercicioId, seriesAlvo: 3, repsAlvo: 10 }],
        });
        expect(r.ok ? null : r.erro.codigo).toBe('EXERCICIO_INEXISTENTE');
      }
    });

    it('recusa nome repetido pela chave (RT01)', async () => {
      const { service } = await montar();
      await service.salvar(TREINO_A);
      const r = await service.salvar({ ...TREINO_A, nome: 'treino   a' });
      expect(r).toEqual({
        ok: false,
        erro: { codigo: 'NOME_DUPLICADO', dados: { nome: 'Treino A' } },
      });
    });

    it('falha sem perfil', async () => {
      const { service } = await montar({ comPerfil: false });
      const r = await service.salvar(TREINO_A);
      expect(r.ok ? null : r.erro.codigo).toBe('PERFIL_INEXISTENTE');
    });
  });

  describe('salvar (editar)', () => {
    it('altera nome, itens e ordem mantendo id e data de criação', async () => {
      const { service, relogio } = await montar();
      const criada = await service.salvar(TREINO_A);
      const id = criada.ok ? criada.valor.id : '';
      relogio.avancarMs(60_000);

      const r = await service.salvar({
        id,
        nome: 'Treino A2',
        itens: [
          { exercicioId: 'remada', seriesAlvo: 3, repsAlvo: 12 },
          { exercicioId: 'supino', seriesAlvo: 5, repsAlvo: 5 },
        ],
      });

      expect(r.ok && r.valor).toEqual({
        id,
        usuarioId: 'u1',
        nome: 'Treino A2',
        criadoEmMs: criada.ok ? criada.valor.criadoEmMs : -1,
        itens: [
          { exercicioId: 'remada', seriesAlvo: 3, repsAlvo: 12 },
          { exercicioId: 'supino', seriesAlvo: 5, repsAlvo: 5 },
        ],
      });
      expect(await service.listar()).toHaveLength(1);
    });

    it('pode manter o próprio nome', async () => {
      const { service } = await montar();
      const criada = await service.salvar(TREINO_A);
      const r = await service.salvar({ ...TREINO_A, id: criada.ok ? criada.valor.id : '' });
      expect(r.ok).toBe(true);
    });

    it('falha para ficha inexistente', async () => {
      const { service } = await montar();
      const r = await service.salvar({ ...TREINO_A, id: 'nao-existe' });
      expect(r.ok ? null : r.erro.codigo).toBe('FICHA_INEXISTENTE');
    });
  });

  describe('listar', () => {
    it('resume as fichas por nome', async () => {
      const { service } = await montar();
      await service.salvar({ ...TREINO_A, nome: 'Treino B' });
      await service.salvar({
        nome: 'Treino A',
        itens: [{ exercicioId: 'supino', seriesAlvo: 3, repsAlvo: 10 }],
      });

      expect(await service.listar()).toEqual([
        { id: 'id2', nome: 'Treino A', quantidadeExercicios: 1 },
        { id: 'id1', nome: 'Treino B', quantidadeExercicios: 2 },
      ]);
    });

    it('fica vazia sem perfil', async () => {
      const { service } = await montar({ comPerfil: false });
      expect(await service.listar()).toEqual([]);
    });
  });

  describe('obter', () => {
    it('traz os itens com nome e grupo do exercício', async () => {
      const { service } = await montar();
      const criada = await service.salvar(TREINO_A);
      const ficha = await service.obter(criada.ok ? criada.valor.id : '');
      expect(ficha?.itens).toEqual([
        {
          exercicioId: 'supino',
          nomeExercicio: 'Supino reto com barra',
          grupo: 'peito',
          seriesAlvo: 4,
          repsAlvo: 8,
        },
        {
          exercicioId: 'remada',
          nomeExercicio: 'Remada baixa na polia',
          grupo: 'costas',
          seriesAlvo: 3,
          repsAlvo: 12,
        },
      ]);
    });

    it('devolve null para ficha inexistente', async () => {
      const { service } = await montar();
      expect(await service.obter('nao-existe')).toBeNull();
    });
  });

  describe('apagar', () => {
    it('apaga a ficha', async () => {
      const { service } = await montar();
      const criada = await service.salvar(TREINO_A);
      const r = await service.apagar(criada.ok ? criada.valor.id : '');
      expect(r).toEqual({ ok: true, valor: undefined });
      expect(await service.listar()).toEqual([]);
    });

    it('falha para ficha inexistente', async () => {
      const { service } = await montar();
      const r = await service.apagar('nao-existe');
      expect(r.ok ? null : r.erro.codigo).toBe('FICHA_INEXISTENTE');
    });
  });
});
