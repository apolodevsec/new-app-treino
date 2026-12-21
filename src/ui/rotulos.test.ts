import { GRUPOS_MUSCULARES } from '../dominio/exercicio/Exercicio';
import { ROTULO_GRUPO } from './rotulos';

describe('ROTULO_GRUPO', () => {
  it('tem um rótulo com acentos para cada grupo', () => {
    expect(GRUPOS_MUSCULARES.map((g) => ROTULO_GRUPO[g])).toEqual([
      'Peito',
      'Costas',
      'Ombros',
      'Bíceps',
      'Tríceps',
      'Antebraço',
      'Abdômen',
      'Quadríceps',
      'Posteriores',
      'Glúteos',
      'Panturrilha',
      'Corpo inteiro',
    ]);
  });
});
