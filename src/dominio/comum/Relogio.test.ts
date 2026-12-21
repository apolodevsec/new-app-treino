import { RelogioFalso, RelogioSistema } from './Relogio';

describe('Relogio (RT02, RT03)', () => {
  it('RelogioFalso devolve o momento e a data local configurados', () => {
    const relogio = new RelogioFalso(new Date(2026, 11, 21, 10, 30));
    expect(relogio.hoje()).toBe('2026-12-21');
    expect(relogio.agoraMs()).toBe(new Date(2026, 11, 21, 10, 30).getTime());
  });

  it('RelogioFalso pode avançar no tempo', () => {
    const relogio = new RelogioFalso(new Date(2026, 11, 21, 23, 0));
    relogio.avancarMs(2 * 60 * 60 * 1000);
    expect(relogio.hoje()).toBe('2026-12-22');
  });

  it('RelogioFalso aceita fuso configurado', () => {
    const relogio = new RelogioFalso(new Date(2026, 11, 21), -180);
    expect(relogio.fusoMinutos()).toBe(-180);
  });

  it('RelogioSistema usa o relógio do aparelho', () => {
    const relogio = new RelogioSistema();
    const antes = Date.now();
    const agora = relogio.agoraMs();
    expect(agora).toBeGreaterThanOrEqual(antes);
    expect(relogio.hoje()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(relogio.fusoMinutos()).toBe(-new Date(agora).getTimezoneOffset());
  });
});
