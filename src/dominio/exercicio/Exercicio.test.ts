import { GRUPOS_MUSCULARES, ehGrupoMuscular, validarNovoExercicio } from './Exercicio';

describe('GrupoMuscular', () => {
  it('tem os 12 grupos do escopo, na ordem de exibição', () => {
    expect(GRUPOS_MUSCULARES).toEqual([
      'peito',
      'costas',
      'ombros',
      'biceps',
      'triceps',
      'antebraco',
      'abdomen',
      'quadriceps',
      'posteriores',
      'gluteos',
      'panturrilha',
      'corpo_inteiro',
    ]);
  });

  it('reconhece só os grupos válidos', () => {
    expect(ehGrupoMuscular('peito')).toBe(true);
    expect(ehGrupoMuscular('cardio')).toBe(false);
  });
});

describe('validarNovoExercicio (RN12)', () => {
  function codigo(nome: string, grupo = 'peito') {
    const r = validarNovoExercicio({ nome, grupo });
    return r.ok ? null : r.erro.codigo;
  }

  it('normaliza o nome e calcula a chave (RT01)', () => {
    expect(validarNovoExercicio({ nome: '  Supino   Máquina ', grupo: 'peito' })).toEqual({
      ok: true,
      valor: { nome: 'Supino Máquina', chaveNome: 'supino maquina', grupo: 'peito' },
    });
  });

  it('exige o nome com 2 a 60 caracteres', () => {
    expect(codigo('  ')).toBe('NOME_OBRIGATORIO');
    expect(codigo('A')).toBe('NOME_TAMANHO_INVALIDO');
    expect(codigo('Ab')).toBeNull();
    expect(codigo('a'.repeat(60))).toBeNull();
    expect(codigo('a'.repeat(61))).toBe('NOME_TAMANHO_INVALIDO');
  });

  it('informa os limites do nome no erro', () => {
    const r = validarNovoExercicio({ nome: 'A', grupo: 'peito' });
    expect(r.ok ? null : r.erro.dados).toEqual({ min: 2, max: 60 });
  });

  it('exige um grupo muscular válido', () => {
    expect(codigo('Supino', 'cardio')).toBe('GRUPO_INVALIDO');
  });
});
