import { DadosPerfil, validarPerfil } from './Usuario';

const HOJE = '2026-12-21';

function dados(parcial: Partial<DadosPerfil> = {}): DadosPerfil {
  return { nome: 'Robson', dataNascimento: '1990-05-10', alturaCm: 175, ...parcial };
}

function codigoDe(d: DadosPerfil) {
  const r = validarPerfil(d, HOJE);
  return r.ok ? null : r.erro.codigo;
}

describe('validarPerfil (RF01)', () => {
  it('aceita um perfil válido', () => {
    expect(validarPerfil(dados(), HOJE)).toEqual({
      ok: true,
      valor: { nome: 'Robson', dataNascimento: '1990-05-10', alturaCm: 175 },
    });
  });

  describe('RN02 nome', () => {
    it('é obrigatório', () => {
      expect(codigoDe(dados({ nome: '' }))).toBe('NOME_OBRIGATORIO');
      expect(codigoDe(dados({ nome: '    ' }))).toBe('NOME_OBRIGATORIO');
    });

    it('é normalizado (RT01)', () => {
      const r = validarPerfil(dados({ nome: '  Ana   Maria ' }), HOJE);
      expect(r.ok && r.valor.nome).toBe('Ana Maria');
    });

    it('tem de 2 a 50 caracteres depois de normalizado', () => {
      expect(codigoDe(dados({ nome: ' A ' }))).toBe('NOME_TAMANHO_INVALIDO');
      expect(codigoDe(dados({ nome: 'Al' }))).toBeNull();
      expect(codigoDe(dados({ nome: 'a'.repeat(50) }))).toBeNull();
      expect(codigoDe(dados({ nome: 'a'.repeat(51) }))).toBe('NOME_TAMANHO_INVALIDO');
    });

    it('informa os limites no erro de tamanho', () => {
      const r = validarPerfil(dados({ nome: 'A' }), HOJE);
      expect(r.ok ? null : r.erro.dados).toEqual({ min: 2, max: 50 });
    });
  });

  describe('RN03 data de nascimento', () => {
    it('precisa ser uma data válida', () => {
      expect(codigoDe(dados({ dataNascimento: '1990-02-30' }))).toBe('DATA_INVALIDA');
      expect(codigoDe(dados({ dataNascimento: '' }))).toBe('DATA_INVALIDA');
    });

    it('não pode estar no futuro', () => {
      expect(codigoDe(dados({ dataNascimento: '2026-12-22' }))).toBe('DATA_NO_FUTURO');
    });

    it('a idade fica entre 13 e 100 anos', () => {
      expect(codigoDe(dados({ dataNascimento: '2013-12-22' }))).toBe('IDADE_FORA_DA_FAIXA'); // 12
      expect(codigoDe(dados({ dataNascimento: '2013-12-21' }))).toBeNull(); // 13
      expect(codigoDe(dados({ dataNascimento: '1926-01-01' }))).toBeNull(); // 100
      expect(codigoDe(dados({ dataNascimento: '1925-12-21' }))).toBe('IDADE_FORA_DA_FAIXA'); // 101
    });

    it('nascido hoje está fora da faixa, não no futuro', () => {
      expect(codigoDe(dados({ dataNascimento: HOJE }))).toBe('IDADE_FORA_DA_FAIXA');
    });
  });

  describe('RN04 altura', () => {
    it('é opcional', () => {
      const r = validarPerfil(dados({ alturaCm: null }), HOJE);
      expect(r.ok && r.valor.alturaCm).toBeNull();
      const r2 = validarPerfil(dados({ alturaCm: undefined }), HOJE);
      expect(r2.ok && r2.valor.alturaCm).toBeNull();
    });

    it('se informada, fica entre 100 e 250 cm', () => {
      expect(codigoDe(dados({ alturaCm: 99 }))).toBe('ALTURA_FORA_DA_FAIXA');
      expect(codigoDe(dados({ alturaCm: 100 }))).toBeNull();
      expect(codigoDe(dados({ alturaCm: 250 }))).toBeNull();
      expect(codigoDe(dados({ alturaCm: 251 }))).toBe('ALTURA_FORA_DA_FAIXA');
    });

    it('é um número inteiro de centímetros', () => {
      expect(codigoDe(dados({ alturaCm: 175.5 }))).toBe('ALTURA_FORA_DA_FAIXA');
      expect(codigoDe(dados({ alturaCm: Number.NaN }))).toBe('ALTURA_FORA_DA_FAIXA');
    });
  });
});
