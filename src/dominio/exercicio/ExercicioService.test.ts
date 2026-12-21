import { ExercicioRepositoryMemoria } from '../../testes/ExercicioRepositoryMemoria';
import { UsuarioRepositoryMemoria } from '../../testes/UsuarioRepositoryMemoria';
import { Exercicio } from './Exercicio';
import { ExercicioService } from './ExercicioService';

const padrao = (id: string, nome: string, grupo: Exercicio['grupo']): Exercicio => ({
  id,
  usuarioId: null,
  nome,
  chaveNome: nome.toLowerCase(),
  grupo,
  padrao: true,
  arquivado: false,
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
  const repo = new ExercicioRepositoryMemoria([
    padrao('supino-reto-barra', 'Supino reto com barra', 'peito'),
    padrao('remada-baixa', 'Remada baixa na polia', 'costas'),
    padrao('crucifixo-halteres', 'Crucifixo com halteres', 'peito'),
  ]);
  let n = 0;
  const service = new ExercicioService(repo, usuarios, () => `e${++n}`);
  return { repo, service };
}

describe('ExercicioService (RF03)', () => {
  describe('listar', () => {
    it('mostra padrão e próprios, por grupo e depois por nome', async () => {
      const { service } = await montar();
      await service.criar({ nome: 'Pullover', grupo: 'costas' });

      const nomes = (await service.listar()).map((e) => e.nome);

      expect(nomes).toEqual([
        'Crucifixo com halteres',
        'Supino reto com barra',
        'Pullover',
        'Remada baixa na polia',
      ]);
    });

    it('esconde os arquivados', async () => {
      const { service, repo } = await montar();
      const r = await service.criar({ nome: 'Pullover', grupo: 'costas' });
      repo.marcarUsoEmSessao(r.ok ? r.valor.id : '');
      await service.remover(r.ok ? r.valor.id : '');

      expect((await service.listar()).map((e) => e.nome)).not.toContain('Pullover');
    });

    it('filtra pela busca sem diferenciar acentos e caixa', async () => {
      const { service } = await montar();
      const nomes = (await service.listar({ busca: '  SUPINO ' })).map((e) => e.nome);
      expect(nomes).toEqual(['Supino reto com barra']);
      expect(await service.listar({ busca: 'pólia' })).toHaveLength(1);
    });

    it('filtra pelo grupo', async () => {
      const { service } = await montar();
      expect((await service.listar({ grupo: 'costas' })).map((e) => e.id)).toEqual([
        'remada-baixa',
      ]);
    });

    it('sem perfil mostra só os padrão', async () => {
      const { service } = await montar({ comPerfil: false });
      expect(await service.listar()).toHaveLength(3);
    });
  });

  describe('criar (RN12)', () => {
    it('cria um exercício próprio do usuário', async () => {
      const { service } = await montar();
      const r = await service.criar({ nome: ' Pullover  na polia ', grupo: 'costas' });
      expect(r).toEqual({
        ok: true,
        valor: {
          id: 'e1',
          usuarioId: 'u1',
          nome: 'Pullover na polia',
          chaveNome: 'pullover na polia',
          grupo: 'costas',
          padrao: false,
          arquivado: false,
        },
      });
    });

    it('recusa nome igual a um padrão pela chave (RT01)', async () => {
      const { service } = await montar();
      const r = await service.criar({ nome: 'SUPINO  reto com barra', grupo: 'peito' });
      expect(r).toEqual({
        ok: false,
        erro: { codigo: 'NOME_DUPLICADO', dados: { nome: 'Supino reto com barra' } },
      });
    });

    it('recusa nome igual a um próprio, mesmo arquivado', async () => {
      const { service, repo } = await montar();
      const r1 = await service.criar({ nome: 'Pullover', grupo: 'costas' });
      repo.marcarUsoEmSessao(r1.ok ? r1.valor.id : '');
      await service.remover(r1.ok ? r1.valor.id : '');

      const r2 = await service.criar({ nome: 'pullover', grupo: 'peito' });
      expect(r2.ok ? null : r2.erro.codigo).toBe('NOME_DUPLICADO');
    });

    it('devolve o erro de validação', async () => {
      const { service } = await montar();
      const r = await service.criar({ nome: 'X', grupo: 'peito' });
      expect(r.ok ? null : r.erro.codigo).toBe('NOME_TAMANHO_INVALIDO');
    });

    it('falha sem perfil', async () => {
      const { service } = await montar({ comPerfil: false });
      const r = await service.criar({ nome: 'Pullover', grupo: 'costas' });
      expect(r.ok ? null : r.erro.codigo).toBe('PERFIL_INEXISTENTE');
    });
  });

  describe('remover (RN13)', () => {
    it('não remove exercício padrão', async () => {
      const { service } = await montar();
      const r = await service.remover('supino-reto-barra');
      expect(r.ok ? null : r.erro.codigo).toBe('EXERCICIO_PADRAO_PROTEGIDO');
      expect(await service.listar()).toHaveLength(3);
    });

    it('apaga um próprio que nunca foi usado', async () => {
      const { service, repo } = await montar();
      const r = await service.criar({ nome: 'Pullover', grupo: 'costas' });
      const id = r.ok ? r.valor.id : '';

      expect(await service.remover(id)).toEqual({ ok: true, valor: 'apagado' });
      expect(await repo.buscar(id)).toBeNull();
    });

    it('arquiva um próprio já usado em sessão, mantendo o histórico', async () => {
      const { service, repo } = await montar();
      const r = await service.criar({ nome: 'Pullover', grupo: 'costas' });
      const id = r.ok ? r.valor.id : '';
      repo.marcarUsoEmSessao(id);

      expect(await service.remover(id)).toEqual({ ok: true, valor: 'arquivado' });
      expect(await repo.buscar(id)).toMatchObject({ id, arquivado: true });
    });

    it('não remove um próprio que está em alguma ficha', async () => {
      const { service, repo } = await montar();
      const r = await service.criar({ nome: 'Pullover', grupo: 'costas' });
      const id = r.ok ? r.valor.id : '';
      repo.marcarUsoEmFicha(id);
      repo.marcarUsoEmSessao(id);

      const remocao = await service.remover(id);
      expect(remocao.ok ? null : remocao.erro.codigo).toBe('EXERCICIO_EM_FICHA');
      expect(await repo.buscar(id)).toMatchObject({ arquivado: false });
    });

    it('falha para um exercício que não existe', async () => {
      const { service } = await montar();
      const r = await service.remover('nao-existe');
      expect(r.ok ? null : r.erro.codigo).toBe('EXERCICIO_INEXISTENTE');
    });

    it('não remove exercício de outro usuário', async () => {
      const { service, repo } = await montar();
      await repo.salvar({
        id: 'alheio',
        usuarioId: 'u2',
        nome: 'Alheio',
        chaveNome: 'alheio',
        grupo: 'peito',
        padrao: false,
        arquivado: false,
      });
      const r = await service.remover('alheio');
      expect(r.ok ? null : r.erro.codigo).toBe('EXERCICIO_INEXISTENTE');
    });
  });
});
