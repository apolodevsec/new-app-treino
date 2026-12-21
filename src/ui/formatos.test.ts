import { dataBrParaIso, mascararData, textoParaInteiroOuNulo } from './formatos';

describe('formatos', () => {
  describe('mascararData', () => {
    it.each([
      ['', ''],
      ['1', '1'],
      ['10', '10'],
      ['100', '10/0'],
      ['1005', '10/05'],
      ['10051', '10/05/1'],
      ['10051990', '10/05/1990'],
      ['100519901', '10/05/1990'],
      ['10/05/1990', '10/05/1990'],
      ['1a0-05', '10/05'],
    ])('"%s" vira "%s"', (entrada, saida) => {
      expect(mascararData(entrada)).toBe(saida);
    });
  });

  describe('dataBrParaIso', () => {
    it('converte DD/MM/AAAA em AAAA-MM-DD', () => {
      expect(dataBrParaIso('10/05/1990')).toBe('1990-05-10');
    });

    it('devolve vazio se incompleta, para o domínio recusar como DATA_INVALIDA', () => {
      expect(dataBrParaIso('10/05/19')).toBe('');
      expect(dataBrParaIso('')).toBe('');
    });
  });

  describe('textoParaInteiroOuNulo', () => {
    it('vazio é nulo', () => {
      expect(textoParaInteiroOuNulo('')).toBeNull();
      expect(textoParaInteiroOuNulo('  ')).toBeNull();
    });

    it('converte números', () => {
      expect(textoParaInteiroOuNulo('175')).toBe(175);
      expect(textoParaInteiroOuNulo(' 175 ')).toBe(175);
    });

    it('texto inválido vira NaN, para o domínio recusar', () => {
      expect(textoParaInteiroOuNulo('abc')).toBeNaN();
    });
  });
});
