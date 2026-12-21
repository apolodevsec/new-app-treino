import { render, screen, userEvent } from '@testing-library/react-native';

import { exercicioPadrao, montarDominioMemoria } from '../../testes/montarDominioMemoria';
import { FichaEditorTela } from './FichaEditorTela';

async function montar() {
  const d = await montarDominioMemoria([
    exercicioPadrao('supino', 'Supino reto com barra', 'peito'),
    exercicioPadrao('remada', 'Remada baixa na polia', 'costas'),
    exercicioPadrao('martelo', 'Rosca martelo', 'biceps'),
  ]);
  const confirmar = jest.fn().mockResolvedValue(true);
  const aoConcluir = jest.fn();
  return { ...d, confirmar, aoConcluir };
}

type Montado = Awaited<ReturnType<typeof montar>>;

async function renderizar(m: Montado, fichaId: string | null = null) {
  await render(
    <FichaEditorTela
      fichaService={m.fichaService}
      exercicioService={m.exercicioService}
      fichaId={fichaId}
      confirmar={m.confirmar}
      aoConcluir={m.aoConcluir}
    />,
  );
}

async function adicionar(user: ReturnType<typeof userEvent.setup>, nome: string) {
  await user.press(screen.getByRole('button', { name: 'Adicionar exercício' }));
  await user.press(await screen.findByRole('button', { name: `Adicionar ${nome}` }));
}

describe('FichaEditorTela (RF04)', () => {
  it('cria uma ficha com exercícios, séries e repetições', async () => {
    const m = await montar();
    const user = userEvent.setup();
    await renderizar(m);

    await user.type(screen.getByLabelText('Nome da ficha'), 'Treino A');
    await adicionar(user, 'Supino reto com barra');
    await adicionar(user, 'Remada baixa na polia');
    await user.clear(screen.getByLabelText('Séries de Supino reto com barra'));
    await user.type(screen.getByLabelText('Séries de Supino reto com barra'), '4');
    await user.clear(screen.getByLabelText('Repetições de Supino reto com barra'));
    await user.type(screen.getByLabelText('Repetições de Supino reto com barra'), '8');
    await user.press(screen.getByRole('button', { name: 'Salvar ficha' }));

    expect(m.aoConcluir).toHaveBeenCalledTimes(1);
    const [resumo] = await m.fichaService.listar();
    const ficha = await m.fichaService.obter(resumo!.id);
    expect(ficha?.nome).toBe('Treino A');
    expect(ficha?.itens.map((i) => [i.exercicioId, i.seriesAlvo, i.repsAlvo])).toEqual([
      ['supino', 4, 8],
      ['remada', 3, 10],
    ]);
  });

  it('busca o exercício a adicionar', async () => {
    const m = await montar();
    const user = userEvent.setup();
    await renderizar(m);

    await user.press(screen.getByRole('button', { name: 'Adicionar exercício' }));
    await user.type(screen.getByLabelText('Buscar exercício para adicionar'), 'martelo');

    expect(
      await screen.findByRole('button', { name: 'Adicionar Rosca martelo' }),
    ).toBeOnTheScreen();
    expect(
      screen.queryByRole('button', { name: 'Adicionar Supino reto com barra' }),
    ).not.toBeOnTheScreen();
  });

  it('exige pelo menos 1 exercício (RN14)', async () => {
    const m = await montar();
    const user = userEvent.setup();
    await renderizar(m);

    await user.type(screen.getByLabelText('Nome da ficha'), 'Treino A');
    await user.press(screen.getByRole('button', { name: 'Salvar ficha' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Adicione pelo menos 1 exercício à ficha.',
    );
    expect(m.aoConcluir).not.toHaveBeenCalled();
  });

  it('diz qual exercício está com repetições fora da faixa (RN15)', async () => {
    const m = await montar();
    const user = userEvent.setup();
    await renderizar(m);

    await user.type(screen.getByLabelText('Nome da ficha'), 'Treino A');
    await adicionar(user, 'Rosca martelo');
    await user.clear(screen.getByLabelText('Repetições de Rosca martelo'));
    await user.type(screen.getByLabelText('Repetições de Rosca martelo'), '99');
    await user.press(screen.getByRole('button', { name: 'Salvar ficha' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Rosca martelo: as repetições devem ficar entre 1 e 50.',
    );
  });

  it('muda a ordem e tira exercícios (RN16)', async () => {
    const m = await montar();
    const user = userEvent.setup();
    await renderizar(m);

    await user.type(screen.getByLabelText('Nome da ficha'), 'Treino A');
    await adicionar(user, 'Supino reto com barra');
    await adicionar(user, 'Remada baixa na polia');
    await adicionar(user, 'Rosca martelo');
    await user.press(screen.getByRole('button', { name: 'Subir Rosca martelo' }));
    await user.press(screen.getByRole('button', { name: 'Descer Supino reto com barra' }));
    await user.press(screen.getByRole('button', { name: 'Tirar Remada baixa na polia' }));

    expect(screen.getAllByLabelText(/^Séries de /).map((e) => e.props['aria-label'])).toEqual([
      'Séries de Rosca martelo',
      'Séries de Supino reto com barra',
    ]);

    await user.press(screen.getByRole('button', { name: 'Salvar ficha' }));
    const [resumo] = await m.fichaService.listar();
    const ficha = await m.fichaService.obter(resumo!.id);
    expect(ficha?.itens.map((i) => i.exercicioId)).toEqual(['martelo', 'supino']);
  });

  it('não oferece subir o primeiro nem descer o último', async () => {
    const m = await montar();
    const user = userEvent.setup();
    await renderizar(m);

    await adicionar(user, 'Supino reto com barra');
    await adicionar(user, 'Rosca martelo');

    expect(
      screen.queryByRole('button', { name: 'Subir Supino reto com barra' }),
    ).not.toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Descer Rosca martelo' })).not.toBeOnTheScreen();
  });

  describe('editando uma ficha existente', () => {
    async function comFicha() {
      const m = await montar();
      const r = await m.fichaService.salvar({
        nome: 'Treino A',
        itens: [
          { exercicioId: 'supino', seriesAlvo: 4, repsAlvo: 8 },
          { exercicioId: 'remada', seriesAlvo: 3, repsAlvo: 12 },
        ],
      });
      return { ...m, id: r.ok ? r.valor.id : '' };
    }

    it('carrega os dados e salva as alterações', async () => {
      const m = await comFicha();
      const user = userEvent.setup();
      await renderizar(m, m.id);

      expect(await screen.findByLabelText('Nome da ficha')).toHaveDisplayValue('Treino A');
      expect(screen.getByLabelText('Séries de Supino reto com barra')).toHaveDisplayValue('4');
      expect(screen.getByLabelText('Repetições de Remada baixa na polia')).toHaveDisplayValue('12');

      await user.clear(screen.getByLabelText('Nome da ficha'));
      await user.type(screen.getByLabelText('Nome da ficha'), 'Treino A2');
      await user.press(screen.getByRole('button', { name: 'Salvar ficha' }));

      expect(m.aoConcluir).toHaveBeenCalled();
      expect((await m.fichaService.obter(m.id))?.nome).toBe('Treino A2');
      expect(await m.fichaService.listar()).toHaveLength(1);
    });

    it('apaga depois de confirmar', async () => {
      const m = await comFicha();
      const user = userEvent.setup();
      await renderizar(m, m.id);

      await user.press(await screen.findByRole('button', { name: 'Apagar ficha' }));

      expect(m.confirmar).toHaveBeenCalledWith(
        'Apagar “Treino A”?',
        'Os treinos já registrados com esta ficha continuam no histórico.',
        'Apagar',
      );
      expect(m.aoConcluir).toHaveBeenCalled();
      expect(await m.fichaService.listar()).toEqual([]);
    });

    it('não apaga se o usuário cancelar', async () => {
      const m = await comFicha();
      m.confirmar.mockResolvedValue(false);
      const user = userEvent.setup();
      await renderizar(m, m.id);

      await user.press(await screen.findByRole('button', { name: 'Apagar ficha' }));

      expect(m.aoConcluir).not.toHaveBeenCalled();
      expect(await m.fichaService.listar()).toHaveLength(1);
    });

    it('avisa quando a ficha não existe', async () => {
      const m = await montar();
      await renderizar(m, 'nao-existe');
      expect(await screen.findByText('Ficha não encontrada.')).toBeOnTheScreen();
    });
  });

  it('ficha nova não oferece apagar', async () => {
    const m = await montar();
    await renderizar(m);
    expect(screen.queryByRole('button', { name: 'Apagar ficha' })).not.toBeOnTheScreen();
  });
});
