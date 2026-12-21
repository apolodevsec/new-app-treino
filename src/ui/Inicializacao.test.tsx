import { render, screen, userEvent } from '@testing-library/react-native';
import { Text } from 'react-native';

import { RelogioFalso } from '../dominio/comum/Relogio';
import { NodeBancoDados } from '../testes/NodeBancoDados';
import { Inicializacao } from './Inicializacao';
import { useServicos } from './ServicosContext';

function MostraServicos() {
  const servicos = useServicos();
  return <Text>{servicos.usuario ? 'serviços prontos' : 'sem serviços'}</Text>;
}

const relogio = new RelogioFalso(new Date(2026, 11, 21));

describe('Inicializacao', () => {
  it('mostra carregando e depois entrega os serviços aos filhos', async () => {
    const bd = NodeBancoDados.abrirEmMemoria();
    await render(
      <Inicializacao abrirBanco={async () => bd} relogio={relogio}>
        <MostraServicos />
      </Inicializacao>,
    );

    expect(await screen.findByText('serviços prontos')).toBeOnTheScreen();
    bd.fechar();
  });

  it('mostra o estado de carregando enquanto o banco abre', async () => {
    await render(
      <Inicializacao abrirBanco={() => new Promise(() => {})} relogio={relogio}>
        <MostraServicos />
      </Inicializacao>,
    );

    expect(screen.getByLabelText('Carregando')).toBeOnTheScreen();
    expect(screen.queryByText('serviços prontos')).not.toBeOnTheScreen();
  });

  it('mostra erro e tenta de novo', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    const bd = NodeBancoDados.abrirEmMemoria();
    const abrirBanco = jest
      .fn()
      .mockRejectedValueOnce(new Error('falhou'))
      .mockResolvedValueOnce(bd);
    const user = userEvent.setup();

    await render(
      <Inicializacao abrirBanco={abrirBanco} relogio={relogio}>
        <MostraServicos />
      </Inicializacao>,
    );

    expect(await screen.findByRole('alert')).toHaveTextContent('Algo deu errado. Tente de novo.');
    await user.press(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByText('serviços prontos')).toBeOnTheScreen();
    expect(abrirBanco).toHaveBeenCalledTimes(2);
    bd.fechar();
  });
});
