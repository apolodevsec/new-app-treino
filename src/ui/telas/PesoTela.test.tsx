import { fireEvent, render, screen, userEvent, within } from '@testing-library/react-native';

import { RelogioFalso } from '../../dominio/comum/Relogio';
import { PesoService } from '../../dominio/peso/PesoService';
import { PesoRepositoryMemoria } from '../../testes/PesoRepositoryMemoria';
import { UsuarioRepositoryMemoria } from '../../testes/UsuarioRepositoryMemoria';
import { PesoTela } from './PesoTela';

async function montar() {
  const usuarios = new UsuarioRepositoryMemoria();
  await usuarios.salvar({
    id: 'u1',
    nome: 'Ana',
    dataNascimento: '1990-01-01',
    alturaCm: null,
    criadoEmMs: 0,
  });
  const repo = new PesoRepositoryMemoria();
  let n = 0;
  const service = new PesoService(
    repo,
    usuarios,
    new RelogioFalso(new Date(2026, 11, 21, 8)),
    () => `p${++n}`,
  );
  return { service, repo };
}

describe('PesoTela (RF02)', () => {
  it('sem registros mostra o estado vazio e a data de hoje preenchida (RN07)', async () => {
    const { service } = await montar();
    await render(<PesoTela pesoService={service} />);

    expect(await screen.findByText('Nenhum peso registrado ainda.')).toBeOnTheScreen();
    expect(screen.getByLabelText('Data')).toHaveDisplayValue('21/12/2026');
  });

  it('registra o peso e mostra na lista', async () => {
    const { service } = await montar();
    const user = userEvent.setup();
    await render(<PesoTela pesoService={service} />);
    await screen.findByText('Nenhum peso registrado ainda.');

    await user.type(screen.getByLabelText('Peso em kg'), '80,5');
    await user.press(screen.getByRole('button', { name: 'Registrar' }));

    const linha = await screen.findByLabelText('21/12/2026, 80,5 kg');
    expect(linha).toBeOnTheScreen();
    expect(screen.getByLabelText('Peso em kg')).toHaveDisplayValue('');
    expect(screen.queryByText('Nenhum peso registrado ainda.')).not.toBeOnTheScreen();
  });

  it('registra numa data passada informada pelo usuário', async () => {
    const { service } = await montar();
    const user = userEvent.setup();
    await render(<PesoTela pesoService={service} />);
    await screen.findByText('Nenhum peso registrado ainda.');

    await user.clear(screen.getByLabelText('Data'));
    await user.type(screen.getByLabelText('Data'), '15122026');
    await user.type(screen.getByLabelText('Peso em kg'), '81');
    await user.press(screen.getByRole('button', { name: 'Registrar' }));

    expect(await screen.findByLabelText('15/12/2026, 81,0 kg')).toBeOnTheScreen();
  });

  it('mostra o erro de regra e não grava', async () => {
    const { service } = await montar();
    const user = userEvent.setup();
    await render(<PesoTela pesoService={service} />);
    await screen.findByText('Nenhum peso registrado ainda.');

    await user.type(screen.getByLabelText('Peso em kg'), '500');
    await user.press(screen.getByRole('button', { name: 'Registrar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'O peso deve ficar entre 20,0 e 400,0 kg.',
    );
    expect(await service.listar()).toEqual([]);
  });

  it('lista do mais novo para o mais antigo com a variação (RN09)', async () => {
    const { service } = await montar();
    await service.registrar({ pesoKg: 80, data: '2026-12-01' });
    await service.registrar({ pesoKg: 79.2, data: '2026-12-15' });
    await render(<PesoTela pesoService={service} />);

    const linhas = await screen.findAllByLabelText(/^\d{2}\/\d{2}\/\d{4}, /);
    expect(linhas.map((l) => l.props['aria-label'])).toEqual([
      '15/12/2026, 79,2 kg, -0,8 kg desde o registro anterior',
      '01/12/2026, 80,0 kg',
    ]);
    expect(within(linhas[0]!).getByText('-0,8 kg')).toBeOnTheScreen();
  });

  it('mostra o gráfico só com 2 registros ou mais (RN10)', async () => {
    const { service } = await montar();
    await service.registrar({ pesoKg: 80, data: '2026-12-01' });
    const { rerender } = await render(<PesoTela pesoService={service} />);
    await screen.findByLabelText('01/12/2026, 80,0 kg');
    expect(screen.queryByLabelText(/^Gráfico da evolução do peso/)).not.toBeOnTheScreen();

    await service.registrar({ pesoKg: 79, data: '2026-12-11' });
    await rerender(<PesoTela pesoService={service} key="2" />);

    expect(await screen.findByLabelText(/^Gráfico da evolução do peso/)).toBeOnTheScreen();
  });

  it('tocar no gráfico mostra a data e o peso do ponto mais próximo', async () => {
    const { service } = await montar();
    await service.registrar({ pesoKg: 80, data: '2026-12-01' });
    await service.registrar({ pesoKg: 79, data: '2026-12-11' });
    await render(<PesoTela pesoService={service} />);

    const grafico = await screen.findByLabelText(/^Gráfico da evolução do peso/);
    await fireEvent.press(grafico, { nativeEvent: { locationX: 0, locationY: 50 } });

    expect(screen.getByText('01/12/2026 · 80,0 kg')).toBeOnTheScreen();
  });

  it('mostra erro de carga e tenta de novo', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    const { service, repo } = await montar();
    jest.spyOn(repo, 'listar').mockRejectedValueOnce(new Error('falhou'));
    const user = userEvent.setup();
    await render(<PesoTela pesoService={service} />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Algo deu errado. Tente de novo.');
    await user.press(screen.getByRole('button', { name: 'Tentar de novo' }));

    expect(await screen.findByText('Nenhum peso registrado ainda.')).toBeOnTheScreen();
  });
});
