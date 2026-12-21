import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { useServicos } from '@/ui/ServicosContext';
import { TreinosTela } from '@/ui/telas/TreinosTela';

export default function Treinos() {
  const { ficha } = useServicos();
  const [sinal, setSinal] = useState(0);

  // Recarrega ao voltar do editor de ficha.
  useFocusEffect(useCallback(() => setSinal((n) => n + 1), []));

  return (
    <TreinosTela
      fichaService={ficha}
      sinalRecarga={sinal}
      aoAbrirFicha={(id) => router.push(`/fichas/${id ?? 'nova'}`)}
      aoAbrirCatalogo={() => router.push('/exercicios')}
    />
  );
}
