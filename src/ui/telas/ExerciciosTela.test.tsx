import { render, screen, userEvent, within } from '@testing-library/react-native';

import { NormalizadorTexto } from '../../dominio/comum/NormalizadorTexto';
import { CATALOGO_PADRAO } from '../../dominio/exercicio/catalogoPadrao';
import { ExercicioService } from '../../dominio/exercicio/ExercicioService';
import { ExercicioRepositoryMemoria } from '../../testes/ExercicioRepositoryMemoria';
import { UsuarioRepositoryMemoria } from '../../testes/UsuarioRepositoryMemoria';
import { ExerciciosTela } from './ExerciciosTela';

async function montar() {
  const usuarios = new UsuarioRepositoryMemoria();
  await usuarios.salvar({
    id: 'u1',
    nome: 'Ana',
    dataNascimento: '1990-01-01',
    alturaCm: null,
    criadoEmMs: 0,
  });
  const repo = new ExercicioRepositoryMemoria(
    CATALOGO_PADRAO.map((e) => ({
      ...e,
      usuarioId: null,
      chaveNome: NormalizadorTexto.chave(e.nome),
      padrao: true,
      arquivado: false,
    })),
  );
  let n = 0;
  const service = new ExercicioService(repo, usuarios, () => `e${++n}`);
  const confirmar = jest.fn().mockResolvedValue(true);
  return { service, repo, confirmar };
}

describe('ExerciciosTela (RF03)', () => {
  it('lista o catálogo padrão por grupo muscular (RN11)', async () => {
    const { service, confirmar } = await montar();
    await render(<ExerciciosTela exercicioService={service} confirmar={confirmar} />);

    expect(await screen.findByRole('heading', { name: 'Peito' })).toBeOnTheScreen();
    expect(screen.getByRole('heading', { name: 'Corpo inteiro' })).toBeOnTheScreen();
    expect(screen.getByText('Supino reto com barra')).toBeOnTheScreen();
  });

  it('não oferece remover exercícios padrão (RN13)', async () => {
    const { service, confirmar } = await montar();
    await render(<ExerciciosTela exercicioService={service} confirmar={confirmar} />);
    await screen.findByText('Supino reto com barra');

    expect(screen.queryByRole('button', { name: /^Remover / })).not.toBeOnTheScreen();
  });

  it('busca sem diferenciar acentos e mostra o vazio', async () => {
    const { service, confirmar } = await montar();
    const user = userEvent.setup();
    await render(<ExerciciosTela exercicioService={service} confirmar={confirmar} />);
    await screen.findByText('Supino reto com barra');

    await user.type(screen.getByLabelText('Buscar exercício'), 'elevacao lat');
    expect(await screen.findByText('Elevação lateral')).toBeOnTheScreen();
    expect(screen.queryByText('Supino reto com barra')).not.toBeOnTheScreen();

    await user.type(screen.getByLabelText('Buscar exercício'), 'xyz');
    expect(await screen.findByText('Nenhum exercício encontrado.')).toBeOnTheScreen();
  });

  it('filtra por grupo muscular', async () => {
    const { service, confirmar } = await montar();
    const user = userEvent.setup();
    await render(<ExerciciosTela exercicioService={service} confirmar={confirmar} />);
    await screen.findByText('Supino reto com barra');

    const filtro = screen.getByLabelText('Filtrar por grupo');
    await user.press(within(filtro).getByRole('radio', { name: 'Panturrilha' }));

    expect(await screen.findByText('Panturrilha em pé')).toBeOnTheScreen();
    expect(screen.queryByText('Supino reto com barra')).not.toBeOnTheScreen();
    expect(within(filtro).getByRole('radio', { name: 'Panturrilha' })).toBeChecked();
  });

  it('cria um exercício próprio (RN12)', async () => {
    const { service, confirmar } = await montar();
    const user = userEvent.setup();
    await render(<ExerciciosTela exercicioService={service} confirmar={confirmar} />);
    await screen.findByText('Supino reto com barra');

    await user.press(screen.getByRole('button', { name: 'Novo exercício' }));
    await user.type(screen.getByLabelText('Nome do exercício'), 'Pullover na polia');
    const grupo = screen.getByLabelText('Grupo do novo exercício');
    await user.press(within(grupo).getByRole('radio', { name: 'Costas' }));
    await user.press(screen.getByRole('button', { name: 'Salvar exercício' }));

    expect(await screen.findByText('Pullover na polia')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Remover Pullover na polia' })).toBeOnTheScreen();
    expect(screen.queryByLabelText('Nome do exercício')).not.toBeOnTheScreen();
  });

  it('mostra o erro de nome duplicado', async () => {
    const { service, confirmar } = await montar();
    const user = userEvent.setup();
    await render(<ExerciciosTela exercicioService={service} confirmar={confirmar} />);
    await screen.findByText('Supino reto com barra');

    await user.press(screen.getByRole('button', { name: 'Novo exercício' }));
    await user.type(screen.getByLabelText('Nome do exercício'), 'supino  RETO com barra');
    const grupo = screen.getByLabelText('Grupo do novo exercício');
    await user.press(within(grupo).getByRole('radio', { name: 'Peito' }));
    await user.press(screen.getByRole('button', { name: 'Salvar exercício' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Já existe “Supino reto com barra”.',
    );
  });

  it('apaga um exercício próprio depois de confirmar', async () => {
    const { service, confirmar } = await montar();
    await service.criar({ nome: 'Pullover', grupo: 'costas' });
    const user = userEvent.setup();
    await render(<ExerciciosTela exercicioService={service} confirmar={confirmar} />);

    await user.press(await screen.findByRole('button', { name: 'Remover Pullover' }));

    expect(confirmar).toHaveBeenCalledWith(
      'Remover “Pullover”?',
      'Se ele já foi usado em algum treino, fica arquivado para manter o histórico.',
      'Remover',
    );
    expect(await screen.findByText('“Pullover” foi apagado.')).toBeOnTheScreen();
    expect(screen.queryByText('Pullover')).not.toBeOnTheScreen();
  });

  it('arquiva um exercício próprio já usado em sessão (RN13)', async () => {
    const { service, repo, confirmar } = await montar();
    const r = await service.criar({ nome: 'Pullover', grupo: 'costas' });
    repo.marcarUsoEmSessao(r.ok ? r.valor.id : '');
    const user = userEvent.setup();
    await render(<ExerciciosTela exercicioService={service} confirmar={confirmar} />);

    await user.press(await screen.findByRole('button', { name: 'Remover Pullover' }));

    expect(
      await screen.findByText('“Pullover” foi arquivado e continua no histórico.'),
    ).toBeOnTheScreen();
  });

  it('não remove se o usuário cancelar', async () => {
    const { service, confirmar } = await montar();
    confirmar.mockResolvedValue(false);
    await service.criar({ nome: 'Pullover', grupo: 'costas' });
    const user = userEvent.setup();
    await render(<ExerciciosTela exercicioService={service} confirmar={confirmar} />);

    await user.press(await screen.findByRole('button', { name: 'Remover Pullover' }));

    expect(screen.getByText('Pullover')).toBeOnTheScreen();
    expect((await service.listar()).map((e) => e.nome)).toContain('Pullover');
  });

  it('mostra o erro quando o exercício está numa ficha', async () => {
    const { service, repo, confirmar } = await montar();
    const r = await service.criar({ nome: 'Pullover', grupo: 'costas' });
    repo.marcarUsoEmFicha(r.ok ? r.valor.id : '');
    const user = userEvent.setup();
    await render(<ExerciciosTela exercicioService={service} confirmar={confirmar} />);

    await user.press(await screen.findByRole('button', { name: 'Remover Pullover' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Este exercício está em uma ficha. Tire-o das fichas antes de remover.',
    );
  });

  it('pede o grupo muscular se o usuário não escolher', async () => {
    const { service, confirmar } = await montar();
    const user = userEvent.setup();
    await render(<ExerciciosTela exercicioService={service} confirmar={confirmar} />);
    await screen.findByText('Supino reto com barra');

    await user.press(screen.getByRole('button', { name: 'Novo exercício' }));
    await user.type(screen.getByLabelText('Nome do exercício'), 'Pullover');
    await user.press(screen.getByRole('button', { name: 'Salvar exercício' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Escolha um grupo muscular.');
  });

  it('mostra erro de carga e tenta de novo', async () => {
    const { service, repo, confirmar } = await montar();
    jest.spyOn(repo, 'listar').mockRejectedValueOnce(new Error('falhou'));
    const user = userEvent.setup();
    await render(<ExerciciosTela exercicioService={service} confirmar={confirmar} />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Algo deu errado. Tente de novo.');
    await user.press(screen.getByRole('button', { name: 'Tentar de novo' }));

    expect(await screen.findByText('Supino reto com barra')).toBeOnTheScreen();
  });
});
