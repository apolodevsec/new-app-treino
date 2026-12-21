import { useServicos } from '@/ui/ServicosContext';
import { PesoTela } from '@/ui/telas/PesoTela';

export default function Peso() {
  const { peso } = useServicos();
  return <PesoTela pesoService={peso} />;
}
