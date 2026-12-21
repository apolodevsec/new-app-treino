import { router, Stack, useLocalSearchParams } from 'expo-router';

import { confirmarComAlerta } from '@/ui/confirmar';
import { useServicos } from '@/ui/ServicosContext';
import { FichaEditorTela } from '@/ui/telas/FichaEditorTela';

/** `/fichas/nova` cria; `/fichas/<id>` edita. */
export default function Ficha() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { ficha, exercicio } = useServicos();
  const fichaId = id === 'nova' ? null : id;

  return (
    <>
      <Stack.Screen options={{ title: fichaId ? 'Editar ficha' : 'Nova ficha' }} />
      <FichaEditorTela
        key={id}
        fichaService={ficha}
        exercicioService={exercicio}
        fichaId={fichaId}
        confirmar={confirmarComAlerta}
        aoConcluir={() => router.back()}
      />
    </>
  );
}
