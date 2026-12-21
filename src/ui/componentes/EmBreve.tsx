import { StyleSheet, Text, View } from 'react-native';

import { cores, espaco } from '../tema';

/** Marcador temporário para as abas ainda não implementadas. */
export function EmBreve({ titulo, requisito }: { titulo: string; requisito: string }) {
  return (
    <View style={estilos.centro}>
      <Text style={estilos.titulo}>{titulo}</Text>
      <Text style={estilos.texto}>Em construção ({requisito}).</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: espaco.s },
  titulo: { fontSize: 20, fontWeight: '600', color: cores.texto },
  texto: { fontSize: 15, color: cores.textoSuave },
});
