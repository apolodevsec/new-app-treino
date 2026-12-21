import { RelogioFalso } from '../comum/Relogio';
import { UsuarioRepositoryMemoria } from '../../testes/UsuarioRepositoryMemoria';
import { DadosPerfil } from './Usuario';
import { UsuarioService } from './UsuarioService';

const PERFIL: DadosPerfil = { nome: 'Robson', dataNascimento: '1990-05-10', alturaCm: 175 };

function montar() {
  const repo = new UsuarioRepositoryMemoria();
  const relogio = new RelogioFalso(new Date(2026, 11, 21, 9, 0));
  let n = 0;
  const service = new UsuarioService(repo, relogio, () => `id-${++n}`);
  return { repo, relogio, service };
}

describe('UsuarioService (RF01)', () => {
  describe('RN01 existePerfil', () => {
    it('é falso no primeiro uso e verdadeiro depois de criar', async () => {
      const { service } = montar();
      expect(await service.existePerfil()).toBe(false);
      await service.criar(PERFIL);
      expect(await service.existePerfil()).toBe(true);
    });
  });

  describe('criar', () => {
    it('salva o perfil validado com id e data de criação', async () => {
      const { service, relogio } = montar();
      const r = await service.criar({ ...PERFIL, nome: '  Robson   Rosa ' });
      expect(r).toEqual({
        ok: true,
        valor: {
          id: 'id-1',
          nome: 'Robson Rosa',
          dataNascimento: '1990-05-10',
          alturaCm: 175,
          criadoEmMs: relogio.agoraMs(),
        },
      });
      expect(await service.obter()).toEqual(r.ok && r.valor);
    });

    it('devolve o erro de validação sem salvar nada', async () => {
      const { service } = montar();
      const r = await service.criar({ ...PERFIL, alturaCm: 300 });
      expect(r.ok ? null : r.erro.codigo).toBe('ALTURA_FORA_DA_FAIXA');
      expect(await service.existePerfil()).toBe(false);
    });

    it('usa a data de hoje do relógio para validar a idade', async () => {
      const { service, relogio } = montar();
      relogio.definir(new Date(2003, 4, 9));
      const r = await service.criar(PERFIL); // nascido em 1990-05-10, faz 13 no dia seguinte
      expect(r.ok ? null : r.erro.codigo).toBe('IDADE_FORA_DA_FAIXA');
    });

    it('recusa um segundo perfil no MVP', async () => {
      const { service } = montar();
      await service.criar(PERFIL);
      const r = await service.criar({ ...PERFIL, nome: 'Outra Pessoa' });
      expect(r.ok ? null : r.erro.codigo).toBe('PERFIL_JA_EXISTE');
    });
  });

  describe('editar', () => {
    it('altera os dados mantendo id e data de criação', async () => {
      const { service, relogio } = montar();
      const criado = await service.criar(PERFIL);
      relogio.avancarMs(1000);
      const r = await service.editar({ nome: 'Rob', dataNascimento: '1991-01-01', alturaCm: null });
      expect(r).toEqual({
        ok: true,
        valor: {
          id: 'id-1',
          nome: 'Rob',
          dataNascimento: '1991-01-01',
          alturaCm: null,
          criadoEmMs: criado.ok ? criado.valor.criadoEmMs : -1,
        },
      });
      expect((await service.obter())?.nome).toBe('Rob');
    });

    it('valida os dados novos', async () => {
      const { service } = montar();
      await service.criar(PERFIL);
      const r = await service.editar({ ...PERFIL, nome: '' });
      expect(r.ok ? null : r.erro.codigo).toBe('NOME_OBRIGATORIO');
      expect((await service.obter())?.nome).toBe('Robson');
    });

    it('falha sem perfil', async () => {
      const { service } = montar();
      const r = await service.editar(PERFIL);
      expect(r.ok ? null : r.erro.codigo).toBe('PERFIL_INEXISTENTE');
    });
  });

  describe('RN05 apagar', () => {
    it('apaga o perfil', async () => {
      const { service, repo } = montar();
      await service.criar(PERFIL);
      const r = await service.apagar();
      expect(r).toEqual({ ok: true, valor: undefined });
      expect(await service.existePerfil()).toBe(false);
      expect(repo.apagados).toEqual(['id-1']);
    });

    it('falha sem perfil', async () => {
      const { service } = montar();
      const r = await service.apagar();
      expect(r.ok ? null : r.erro.codigo).toBe('PERFIL_INEXISTENTE');
    });
  });
});
