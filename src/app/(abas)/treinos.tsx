import { Link } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { EmBreve } from '@/ui/componentes/EmBreve';
import { cores, espaco } from '@/ui/tema';

export default function Treinos() {
  return (
    <View style={estilos.tela}>
      <EmBreve titulo="Treinos" requisito="RF04 e RF05" />
      <Link href="/exercicios" style={estilos.link} role="link">
        Ver catálogo de exercícios
      </Link>
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1 },
  link: {
    margin: espaco.m,
    padding: espaco.m,
    textAlign: 'center',
    color: cores.primaria,
    fontSize: 16,
    fontWeight: '600',
    borderWidth: 1,
    borderColor: cores.primaria,
    borderRadius: 8,
  },
});
