import { Redirect } from 'expo-router';
import { useCallback } from 'react';

import { EstadoCarregando, EstadoErro } from '@/ui/componentes/Estados';
import { MensagensErro } from '@/ui/MensagensErro';
import { useServicos } from '@/ui/ServicosContext';
import { useCarregamento } from '@/ui/useCarregamento';

/** RN01: sem perfil salvo, abre direto na criação de perfil. */
export default function Inicio() {
  const { usuario } = useServicos();
  const carregar = useCallback(() => usuario.existePerfil(), [usuario]);
  const { estado, tentarDeNovo } = useCarregamento(carregar);

  if (estado.tipo === 'carregando') return <EstadoCarregando />;
  if (estado.tipo === 'erro') {
    return <EstadoErro mensagem={MensagensErro.falhaInesperada()} aoTentarDeNovo={tentarDeNovo} />;
  }
  return <Redirect href={estado.valor ? '/treinos' : '/perfil/novo'} />;
}
