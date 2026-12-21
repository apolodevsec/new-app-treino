import { act, renderHook, waitFor } from '@testing-library/react-native';

import { useCarregamento } from './useCarregamento';

describe('useCarregamento', () => {
  it('começa carregando e passa a pronto com o valor', async () => {
    const carregar = async () => 42;
    const { result } = await renderHook(() => useCarregamento(carregar));
    await waitFor(() => expect(result.current.estado).toEqual({ tipo: 'pronto', valor: 42 }));
  });

  it('passa a erro se a carga falhar e carrega de novo ao tentar de novo', async () => {
    const carregar = jest.fn().mockRejectedValueOnce(new Error('x')).mockResolvedValueOnce('ok');
    const { result } = await renderHook(() => useCarregamento(carregar));
    await waitFor(() =>
      expect(result.current.estado).toEqual({ tipo: 'erro', causa: expect.any(Error) }),
    );

    await act(async () => result.current.tentarDeNovo());

    await waitFor(() => expect(result.current.estado).toEqual({ tipo: 'pronto', valor: 'ok' }));
    expect(carregar).toHaveBeenCalledTimes(2);
  });

  it('recarregar busca de novo sem voltar a carregando', async () => {
    let n = 0;
    const carregar = async () => ++n;
    const { result } = await renderHook(() => useCarregamento(carregar));
    await waitFor(() => expect(result.current.estado).toEqual({ tipo: 'pronto', valor: 1 }));

    await act(async () => result.current.recarregar());

    expect(result.current.estado).toEqual({ tipo: 'pronto', valor: 2 });
  });

  it('ignora o resultado de uma carga que terminou depois de desmontar', async () => {
    let resolver!: (v: number) => void;
    const carregar = () => new Promise<number>((r) => (resolver = r));
    const { result, unmount } = await renderHook(() => useCarregamento(carregar));
    expect(result.current.estado).toEqual({ tipo: 'carregando' });
    await unmount();
    await act(async () => resolver(1));
    expect(result.current.estado).toEqual({ tipo: 'carregando' });
  });
});
