import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { cores, espaco } from '../tema';

/** Estados padrão de toda tela que carrega dados: carregando, erro (vazio e pronto ficam na tela). */

export function EstadoCarregando() {
  return (
    <View style={estilos.centro}>
      <ActivityIndicator aria-label="Carregando" size="large" color={cores.primaria} />
    </View>
  );
}

export function EstadoErro({
  mensagem,
  aoTentarDeNovo,
}: {
  mensagem: string;
  aoTentarDeNovo: () => void;
}) {
  return (
    <View style={estilos.centro}>
      <Text role="alert" style={estilos.mensagem}>
        {mensagem}
      </Text>
      <Pressable
        role="button"
        aria-label="Tentar de novo"
        onPress={aoTentarDeNovo}
        style={estilos.botao}
      >
        <Text style={estilos.textoBotao}>Tentar de novo</Text>
      </Pressable>
    </View>
  );
}

const estilos = StyleSheet.create({
  centro: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: espaco.l,
    gap: espaco.m,
    backgroundColor: cores.fundo,
  },
  mensagem: { fontSize: 16, color: cores.texto, textAlign: 'center' },
  botao: {
    backgroundColor: cores.primaria,
    borderRadius: 8,
    paddingVertical: espaco.s,
    paddingHorizontal: espaco.l,
  },
  textoBotao: { color: cores.sobrePrimaria, fontSize: 16, fontWeight: '600' },
});
