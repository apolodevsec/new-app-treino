import {
  dataBrParaIso,
  dataIsoParaBr,
  formatarKg,
  formatarVariacaoKg,
  mascararData,
  textoParaDecimal,
  textoParaInteiroOuNulo,
} from './formatos';

describe('formatos', () => {
  describe('textoParaDecimal', () => {
    it('aceita vírgula ou ponto', () => {
      expect(textoParaDecimal('80,5')).toBe(80.5);
      expect(textoParaDecimal(' 80.5 ')).toBe(80.5);
      expect(textoParaDecimal('80')).toBe(80);
    });

    it('vazio ou inválido vira NaN, para o domínio recusar', () => {
      expect(textoParaDecimal('')).toBeNaN();
      expect(textoParaDecimal('8,0,5')).toBeNaN();
    });
  });

  describe('formatarKg (RT04)', () => {
    it('mostra gramas como kg com uma casa e vírgula', () => {
      expect(formatarKg(80500)).toBe('80,5');
      expect(formatarKg(80000)).toBe('80,0');
      expect(formatarKg(100000)).toBe('100,0');
    });
  });

  describe('formatarVariacaoKg', () => {
    it('mostra o sinal e a unidade', () => {
      expect(formatarVariacaoKg(500)).toBe('+0,5 kg');
      expect(formatarVariacaoKg(-1300)).toBe('-1,3 kg');
      expect(formatarVariacaoKg(0)).toBe('0,0 kg');
    });
  });

  describe('dataIsoParaBr', () => {
    it('converte AAAA-MM-DD em DD/MM/AAAA', () => {
      expect(dataIsoParaBr('2026-12-21')).toBe('21/12/2026');
    });
  });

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
