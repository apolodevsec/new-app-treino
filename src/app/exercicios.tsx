import { confirmarComAlerta } from '@/ui/confirmar';
import { useServicos } from '@/ui/ServicosContext';
import { ExerciciosTela } from '@/ui/telas/ExerciciosTela';

export default function Exercicios() {
  const { exercicio } = useServicos();
  return <ExerciciosTela exercicioService={exercicio} confirmar={confirmarComAlerta} />;
}
