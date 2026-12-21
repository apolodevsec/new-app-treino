import { useCallback, useEffect, useState } from 'react';

export type EstadoCarga<T> =
  { tipo: 'carregando' } | { tipo: 'erro'; causa: unknown } | { tipo: 'pronto'; valor: T };

/**
 * Executa `carregar` ao montar (e quando a função muda) e expõe o estado.
 * `carregar` deve ser estável (useCallback ou definida fora do componente).
 */
export function useCarregamento<T>(carregar: () => Promise<T>) {
  const [estado, setEstado] = useState<EstadoCarga<T>>({ tipo: 'carregando' });
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let ativo = true;
    carregar().then(
      (valor) => ativo && setEstado({ tipo: 'pronto', valor }),
      (causa: unknown) => ativo && setEstado({ tipo: 'erro', causa }),
    );
    return () => {
      ativo = false;
    };
  }, [carregar, tentativa]);

  const tentarDeNovo = useCallback(() => {
    setEstado({ tipo: 'carregando' });
    setTentativa((n) => n + 1);
  }, []);

  /** Busca de novo mantendo o conteúdo atual na tela até a resposta chegar. */
  const recarregar = useCallback(() => setTentativa((n) => n + 1), []);

  return { estado, tentarDeNovo, recarregar };
}
