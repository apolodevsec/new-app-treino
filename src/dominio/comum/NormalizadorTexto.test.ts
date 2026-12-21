import { NormalizadorTexto } from './NormalizadorTexto';

describe('NormalizadorTexto (RT01)', () => {
  describe('normalizar', () => {
    it('apara as pontas', () => {
      expect(NormalizadorTexto.normalizar('  Supino Reto  ')).toBe('Supino Reto');
    });

    it('reduz espaços internos repetidos a um', () => {
      expect(NormalizadorTexto.normalizar('Supino    Reto\t\tcom  Barra')).toBe(
        'Supino Reto com Barra',
      );
    });

    it('mantém maiúsculas e acentos do que foi digitado', () => {
      expect(NormalizadorTexto.normalizar('Elevação  Lateral')).toBe('Elevação Lateral');
    });

    it('devolve vazio para texto só com espaços', () => {
      expect(NormalizadorTexto.normalizar('   \n ')).toBe('');
    });
  });

  describe('chave', () => {
    it('gera chave em minúsculas e sem acentos', () => {
      expect(NormalizadorTexto.chave('Elevação Lateral')).toBe('elevacao lateral');
    });

    it('trata nomes com espaçamento e caixa diferentes como iguais', () => {
      expect(NormalizadorTexto.chave('supino  reto')).toBe(NormalizadorTexto.chave(' Supino Reto'));
    });

    it('remove marcas de texto já decomposto (NFD)', () => {
      expect(NormalizadorTexto.chave('Rosca Bi\u0301ceps')).toBe('rosca biceps');
    });
  });
});
