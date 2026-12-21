import { createContext, ReactNode, useContext } from 'react';

import type { Servicos } from '../infra/montarServicos';

const Contexto = createContext<Servicos | null>(null);

export function ProvedorServicos({
  servicos,
  children,
}: {
  servicos: Servicos;
  children: ReactNode;
}) {
  return <Contexto.Provider value={servicos}>{children}</Contexto.Provider>;
}

export function useServicos(): Servicos {
  const servicos = useContext(Contexto);
  if (!servicos) throw new Error('useServicos usado fora de ProvedorServicos');
  return servicos;
}
