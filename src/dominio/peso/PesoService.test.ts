import { RelogioFalso } from '../comum/Relogio';
import { PesoRepositoryMemoria } from '../../testes/PesoRepositoryMemoria';
import { UsuarioRepositoryMemoria } from '../../testes/UsuarioRepositoryMemoria';
import { PesoService } from './PesoService';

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
  const repo = new PesoRepositoryMemoria();
  const relogio = new RelogioFalso(new Date(2026, 11, 21, 8, 0));
  let n = 0;
  const service = new PesoService(repo, usuarios, relogio, () => `p${++n}`);
  return { repo, relogio, service };
}

describe('PesoService (RF02)', () => {
  describe('registrar', () => {
    it('grava o peso em gramas para o usuário', async () => {
      const { service } = await montar();
      const r = await service.registrar({ pesoKg: 80.5, data: '2026-12-20' });
      expect(r).toEqual({
        ok: true,
        valor: { id: 'p1', usuarioId: 'u1', data: '2026-12-20', pesoG: 80500 },
      });
    });

    it('usa hoje como data padrão (RN07)', async () => {
      const { service } = await montar();
      const r = await service.registrar({ pesoKg: 80 });
      expect(r.ok && r.valor.data).toBe('2026-12-21');
    });

    it('substitui o registro do mesmo dia, mantendo o id (RN08)', async () => {
      const { service } = await montar();
      await service.registrar({ pesoKg: 80, data: '2026-12-21' });
      const r = await service.registrar({ pesoKg: 79.5, data: '2026-12-21' });

      expect(r.ok && r.valor).toEqual({
        id: 'p1',
        usuarioId: 'u1',
        data: '2026-12-21',
        pesoG: 79500,
      });
      expect(await service.listar()).toHaveLength(1);
    });

    it('devolve o erro de validação sem gravar', async () => {
      const { service } = await montar();
      const r = await service.registrar({ pesoKg: 500 });
      expect(r.ok ? null : r.erro.codigo).toBe('PESO_FORA_DA_FAIXA');
      expect(await service.listar()).toEqual([]);
    });

    it('falha sem perfil', async () => {
      const { service } = await montar({ comPerfil: false });
      const r = await service.registrar({ pesoKg: 80 });
      expect(r.ok ? null : r.erro.codigo).toBe('PERFIL_INEXISTENTE');
    });
  });

  describe('listar (RN09)', () => {
    it('lista do mais novo para o mais antigo com a variação', async () => {
      const { service } = await montar();
      await service.registrar({ pesoKg: 80, data: '2026-12-01' });
      await service.registrar({ pesoKg: 79.2, data: '2026-12-15' });

      expect(await service.listar()).toEqual([
        { id: 'p2', data: '2026-12-15', pesoG: 79200, variacaoG: -800 },
        { id: 'p1', data: '2026-12-01', pesoG: 80000, variacaoG: null },
      ]);
    });

    it('fica vazia sem perfil', async () => {
      const { service } = await montar({ comPerfil: false });
      expect(await service.listar()).toEqual([]);
    });
  });

  describe('serieParaGrafico (RN10)', () => {
    it('é nula com menos de 2 registros', async () => {
      const { service } = await montar();
      expect(await service.serieParaGrafico()).toBeNull();
      await service.registrar({ pesoKg: 80, data: '2026-12-01' });
      expect(await service.serieParaGrafico()).toBeNull();
    });

    it('com 2 ou mais, vem do mais antigo para o mais novo', async () => {
      const { service } = await montar();
      await service.registrar({ pesoKg: 79, data: '2026-12-10' });
      await service.registrar({ pesoKg: 80, data: '2026-12-01' });
      expect(await service.serieParaGrafico()).toEqual([
        { data: '2026-12-01', pesoG: 80000 },
        { data: '2026-12-10', pesoG: 79000 },
      ]);
    });
  });

  it('hoje vem do relógio (para a tela preencher a data)', async () => {
    const { service } = await montar();
    expect(service.hoje()).toBe('2026-12-21');
  });
});
