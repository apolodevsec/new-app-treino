import { render, screen, userEvent } from '@testing-library/react-native';

import { exercicioPadrao, montarDominioMemoria } from '../../testes/montarDominioMemoria';
import { TreinosTela } from './TreinosTela';

async function montar() {
  const d = await montarDominioMemoria([
    exercicioPadrao('supino', 'Supino reto com barra', 'peito'),
    exercicioPadrao('remada', 'Remada baixa na polia', 'costas'),
  ]);
  const aoAbrirFicha = jest.fn();
  const aoAbrirCatalogo = jest.fn();
  return { ...d, aoAbrirFicha, aoAbrirCatalogo };
}

describe('TreinosTela (RF04)', () => {
  it('sem fichas mostra o vazio com a primeira ação', async () => {
    const { fichaService, aoAbrirFicha, aoAbrirCatalogo } = await montar();
    const user = userEvent.setup();
    await render(
      <TreinosTela
        fichaService={fichaService}
        sinalRecarga={0}
        aoAbrirFicha={aoAbrirFicha}
        aoAbrirCatalogo={aoAbrirCatalogo}
      />,
    );

    expect(await screen.findByText('Nenhuma ficha ainda.')).toBeOnTheScreen();
    await user.press(screen.getByRole('button', { name: 'Criar primeira ficha' }));
    expect(aoAbrirFicha).toHaveBeenCalledWith(null);
  });

  it('lista as fichas com a quantidade de exercícios e abre ao tocar', async () => {
    const { fichaService, aoAbrirFicha, aoAbrirCatalogo } = await montar();
    const a = await fichaService.salvar({
      nome: 'Treino A',
      itens: [
        { exercicioId: 'supino', seriesAlvo: 3, repsAlvo: 10 },
        { exercicioId: 'remada', seriesAlvo: 3, repsAlvo: 10 },
      ],
    });
    await fichaService.salvar({
      nome: 'Treino B',
      itens: [{ exercicioId: 'remada', seriesAlvo: 3, repsAlvo: 10 }],
    });
    const user = userEvent.setup();
    await render(
      <TreinosTela
        fichaService={fichaService}
        sinalRecarga={0}
        aoAbrirFicha={aoAbrirFicha}
        aoAbrirCatalogo={aoAbrirCatalogo}
      />,
    );

    expect(await screen.findByRole('button', { name: 'Treino A, 2 exercícios' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Treino B, 1 exercício' })).toBeOnTheScreen();

    await user.press(screen.getByRole('button', { name: 'Treino A, 2 exercícios' }));
    expect(aoAbrirFicha).toHaveBeenCalledWith(a.ok ? a.valor.id : '');

    await user.press(screen.getByRole('button', { name: 'Nova ficha' }));
    expect(aoAbrirFicha).toHaveBeenLastCalledWith(null);

    await user.press(screen.getByRole('button', { name: 'Catálogo de exercícios' }));
    expect(aoAbrirCatalogo).toHaveBeenCalled();
  });

  it('recarrega quando o sinal muda (volta do editor)', async () => {
    const { fichaService, aoAbrirFicha, aoAbrirCatalogo } = await montar();
    const props = { fichaService, aoAbrirFicha, aoAbrirCatalogo };
    const { rerender } = await render(<TreinosTela {...props} sinalRecarga={0} />);
    await screen.findByText('Nenhuma ficha ainda.');

    await fichaService.salvar({
      nome: 'Treino A',
      itens: [{ exercicioId: 'supino', seriesAlvo: 3, repsAlvo: 10 }],
    });
    await rerender(<TreinosTela {...props} sinalRecarga={1} />);

    expect(await screen.findByRole('button', { name: 'Treino A, 1 exercício' })).toBeOnTheScreen();
  });

  it('mostra erro de carga e tenta de novo', async () => {
    const { fichaService, fichaRepo, aoAbrirFicha, aoAbrirCatalogo } = await montar();
    jest.spyOn(fichaRepo, 'listar').mockRejectedValueOnce(new Error('falhou'));
    const user = userEvent.setup();
    await render(
      <TreinosTela
        fichaService={fichaService}
        sinalRecarga={0}
        aoAbrirFicha={aoAbrirFicha}
        aoAbrirCatalogo={aoAbrirCatalogo}
      />,
    );

    expect(await screen.findByRole('alert')).toHaveTextContent('Algo deu errado. Tente de novo.');
    await user.press(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByText('Nenhuma ficha ainda.')).toBeOnTheScreen();
  });
});
