/** RT04: peso corporal e carga são gravados em gramas inteiras. */
export const Unidades = {
  kgParaGramas(kg: number): number {
    return Math.round(kg * 1000);
  },

  gramasParaKg(gramas: number): number {
    return gramas / 1000;
  },

  temNoMaximoUmaCasa(kg: number): boolean {
    if (!Number.isFinite(kg)) return false;
    const dezenas = kg * 10;
    return Math.abs(dezenas - Math.round(dezenas)) < 1e-9;
  },
};
