import { DataCalendario } from './DataCalendario';

describe('DataCalendario (RT02)', () => {
  describe('ehValida', () => {
    it.each(['2026-12-21', '2000-02-29', '1990-01-01'])('aceita %s', (data) => {
      expect(DataCalendario.ehValida(data)).toBe(true);
    });

    it.each(['2026-13-01', '2026-02-30', '2001-02-29', '21/12/2026', '2026-1-1', '', 'abc'])(
      'recusa %s',
      (data) => {
        expect(DataCalendario.ehValida(data)).toBe(false);
      },
    );
  });

  describe('deDate', () => {
    it('usa o calendário local do Date', () => {
      expect(DataCalendario.deDate(new Date(2026, 11, 21, 23, 59))).toBe('2026-12-21');
      expect(DataCalendario.deDate(new Date(2026, 0, 5, 0, 0))).toBe('2026-01-05');
    });
  });

  describe('comparar', () => {
    it('ordena datas cronologicamente', () => {
      expect(DataCalendario.comparar('2026-01-01', '2026-12-31')).toBeLessThan(0);
      expect(DataCalendario.comparar('2026-12-31', '2026-01-01')).toBeGreaterThan(0);
      expect(DataCalendario.comparar('2026-05-05', '2026-05-05')).toBe(0);
    });
  });

  describe('idadeEmAnos', () => {
    it('conta anos completos', () => {
      expect(DataCalendario.idadeEmAnos('2000-06-15', '2026-06-14')).toBe(25);
      expect(DataCalendario.idadeEmAnos('2000-06-15', '2026-06-15')).toBe(26);
      expect(DataCalendario.idadeEmAnos('2000-06-15', '2026-12-21')).toBe(26);
    });

    it('trata quem nasceu em 29 de fevereiro', () => {
      expect(DataCalendario.idadeEmAnos('2004-02-29', '2025-02-28')).toBe(20);
      expect(DataCalendario.idadeEmAnos('2004-02-29', '2025-03-01')).toBe(21);
    });
  });
});
