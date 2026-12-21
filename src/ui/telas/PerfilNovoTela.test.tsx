import { render, screen, userEvent } from '@testing-library/react-native';

import { RelogioFalso } from '../../dominio/comum/Relogio';
import { UsuarioService } from '../../dominio/usuario/UsuarioService';
import { UsuarioRepositoryMemoria } from '../../testes/UsuarioRepositoryMemoria';
import { PerfilNovoTela } from './PerfilNovoTela';

function montar() {
  const repo = new UsuarioRepositoryMemoria();
  const service = new UsuarioService(repo, new RelogioFalso(new Date(2026, 11, 21)), () => 'u1');
  const aoCriar = jest.fn();
  return { repo, service, aoCriar };
}

describe('PerfilNovoTela (RF01)', () => {
  it('cria o perfil e avisa quem chamou', async () => {
    const { service, aoCriar } = montar();
    const user = userEvent.setup();
    await render(<PerfilNovoTela usuarioService={service} aoCriar={aoCriar} />);

    await user.type(screen.getByLabelText('Nome'), '  Ana   Maria ');
    await user.type(screen.getByLabelText('Data de nascimento'), '10051990');
    await user.type(screen.getByLabelText('Altura em cm (opcional)'), '165');
    await user.press(screen.getByRole('button', { name: 'Criar perfil' }));

    expect(aoCriar).toHaveBeenCalledTimes(1);
    expect(await service.obter()).toMatchObject({
      nome: 'Ana Maria',
      dataNascimento: '1990-05-10',
      alturaCm: 165,
    });
  });

  it('formata a data enquanto o usuário digita', async () => {
    const { service, aoCriar } = montar();
    const user = userEvent.setup();
    await render(<PerfilNovoTela usuarioService={service} aoCriar={aoCriar} />);

    await user.type(screen.getByLabelText('Data de nascimento'), '10051990');

    expect(screen.getByLabelText('Data de nascimento')).toHaveDisplayValue('10/05/1990');
  });

  it('aceita perfil sem altura (RN04)', async () => {
    const { service, aoCriar } = montar();
    const user = userEvent.setup();
    await render(<PerfilNovoTela usuarioService={service} aoCriar={aoCriar} />);

    await user.type(screen.getByLabelText('Nome'), 'Ana');
    await user.type(screen.getByLabelText('Data de nascimento'), '10051990');
    await user.press(screen.getByRole('button', { name: 'Criar perfil' }));

    expect(aoCriar).toHaveBeenCalled();
    expect((await service.obter())?.alturaCm).toBeNull();
  });

  it('mostra a mensagem do erro de regra e não cria', async () => {
    const { service, aoCriar } = montar();
    const user = userEvent.setup();
    await render(<PerfilNovoTela usuarioService={service} aoCriar={aoCriar} />);

    await user.type(screen.getByLabelText('Nome'), 'Ana');
    await user.type(screen.getByLabelText('Data de nascimento'), '10052020');
    await user.press(screen.getByRole('button', { name: 'Criar perfil' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'A idade deve ficar entre 13 e 100 anos.',
    );
    expect(aoCriar).not.toHaveBeenCalled();
    expect(await service.existePerfil()).toBe(false);
  });

  it('mostra uma mensagem genérica se o banco falhar', async () => {
    const { service, repo, aoCriar } = montar();
    jest.spyOn(repo, 'salvar').mockRejectedValue(new Error('disk I/O error'));
    const user = userEvent.setup();
    await render(<PerfilNovoTela usuarioService={service} aoCriar={aoCriar} />);

    await user.type(screen.getByLabelText('Nome'), 'Ana');
    await user.type(screen.getByLabelText('Data de nascimento'), '10051990');
    await user.press(screen.getByRole('button', { name: 'Criar perfil' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Algo deu errado. Tente de novo.');
    expect(aoCriar).not.toHaveBeenCalled();
  });
});
