import { Unidades } from './Unidades';

describe('Unidades (RT04)', () => {
  it('converte kg em gramas inteiras', () => {
    expect(Unidades.kgParaGramas(80.5)).toBe(80500);
    expect(Unidades.kgParaGramas(0.1)).toBe(100);
    expect(Unidades.kgParaGramas(72.3)).toBe(72300);
  });

  it('converte gramas em kg', () => {
    expect(Unidades.gramasParaKg(80500)).toBe(80.5);
  });

  it('diz se um valor em kg tem no máximo uma casa decimal', () => {
    expect(Unidades.temNoMaximoUmaCasa(80)).toBe(true);
    expect(Unidades.temNoMaximoUmaCasa(80.5)).toBe(true);
    expect(Unidades.temNoMaximoUmaCasa(0.3)).toBe(true);
    expect(Unidades.temNoMaximoUmaCasa(80.55)).toBe(false);
    expect(Unidades.temNoMaximoUmaCasa(Number.NaN)).toBe(false);
    expect(Unidades.temNoMaximoUmaCasa(Number.POSITIVE_INFINITY)).toBe(false);
  });
});
