import { ReactNode, useCallback } from 'react';

import { Relogio } from '../dominio/comum/Relogio';
import { BancoDados } from '../infra/banco/BancoDados';
import { montarServicos } from '../infra/montarServicos';
import { EstadoCarregando, EstadoErro } from './componentes/Estados';
import { MensagensErro } from './MensagensErro';
import { ProvedorServicos } from './ServicosContext';
import { useCarregamento } from './useCarregamento';

interface Props {
  abrirBanco: () => Promise<BancoDados>;
  relogio: Relogio;
  children: ReactNode;
}

/** Abre o banco, aplica as migrações e só então mostra o app. */
export function Inicializacao({ abrirBanco, relogio, children }: Props) {
  const carregar = useCallback(async () => {
    try {
      return await montarServicos(await abrirBanco(), relogio);
    } catch (e) {
      console.error('Falha ao iniciar o banco', e);
      throw e;
    }
  }, [abrirBanco, relogio]);
  const { estado, tentarDeNovo } = useCarregamento(carregar);

  if (estado.tipo === 'carregando') return <EstadoCarregando />;
  if (estado.tipo === 'erro') {
    return <EstadoErro mensagem={MensagensErro.falhaInesperada()} aoTentarDeNovo={tentarDeNovo} />;
  }
  return <ProvedorServicos servicos={estado.valor}>{children}</ProvedorServicos>;
}
