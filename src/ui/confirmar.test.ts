import { Alert, AlertButton } from 'react-native';

import { confirmarComAlerta } from './confirmar';

describe('confirmarComAlerta', () => {
  function botoes(): AlertButton[] {
    const chamada = jest.mocked(Alert.alert).mock.calls[0]!;
    return chamada[2]!;
  }

  beforeEach(() => {
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('resolve true ao confirmar', async () => {
    const resposta = confirmarComAlerta('Remover?', 'Detalhes', 'Remover');
    expect(Alert.alert).toHaveBeenCalledWith(
      'Remover?',
      'Detalhes',
      expect.any(Array),
      expect.any(Object),
    );
    const confirmar = botoes().find((b) => b.text === 'Remover')!;
    expect(confirmar.style).toBe('destructive');
    confirmar.onPress!();
    await expect(resposta).resolves.toBe(true);
  });

  it('resolve false ao cancelar', async () => {
    const resposta = confirmarComAlerta('Remover?', 'Detalhes', 'Remover');
    botoes().find((b) => b.text === 'Cancelar')!.onPress!();
    await expect(resposta).resolves.toBe(false);
  });

  it('resolve false ao fechar o alerta sem escolher', async () => {
    const resposta = confirmarComAlerta('Remover?', 'Detalhes', 'Remover');
    const opcoes = jest.mocked(Alert.alert).mock.calls[0]![3]!;
    opcoes.onDismiss!();
    await expect(resposta).resolves.toBe(false);
  });
});
