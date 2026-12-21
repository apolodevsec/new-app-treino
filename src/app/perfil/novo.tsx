import { router } from 'expo-router';

import { useServicos } from '@/ui/ServicosContext';
import { PerfilNovoTela } from '@/ui/telas/PerfilNovoTela';

export default function PerfilNovo() {
  const { usuario } = useServicos();
  return <PerfilNovoTela usuarioService={usuario} aoCriar={() => router.replace('/treinos')} />;
}
