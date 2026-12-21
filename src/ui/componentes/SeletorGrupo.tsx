import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { GRUPOS_MUSCULARES, GrupoMuscular } from '../../dominio/exercicio/Exercicio';
import { ROTULO_GRUPO } from '../rotulos';
import { cores, espaco } from '../tema';

interface Props {
  rotulo: string;
  valor: GrupoMuscular | null;
  aoMudar: (grupo: GrupoMuscular | null) => void;
  /** Mostra a opção "Todos" (valor null). */
  comTodos?: boolean;
}

/** Fileira de chips de escolha única para grupo muscular. */
export function SeletorGrupo({ rotulo, valor, aoMudar, comTodos = false }: Props) {
  const opcoes: { valor: GrupoMuscular | null; texto: string }[] = [
    ...(comTodos ? [{ valor: null, texto: 'Todos' }] : []),
    ...GRUPOS_MUSCULARES.map((g) => ({ valor: g, texto: ROTULO_GRUPO[g] })),
  ];
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      role="radiogroup"
      aria-label={rotulo}
      contentContainerStyle={estilos.fileira}
      keyboardShouldPersistTaps="handled"
    >
      {opcoes.map((o) => {
        const marcado = o.valor === valor;
        return (
          <Pressable
            key={o.texto}
            role="radio"
            aria-checked={marcado}
            aria-label={o.texto}
            onPress={() => aoMudar(o.valor)}
            style={[estilos.chip, marcado && estilos.chipMarcado]}
          >
            <Text style={[estilos.texto, marcado && estilos.textoMarcado]}>{o.texto}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  fileira: { gap: espaco.s, paddingVertical: espaco.xs },
  chip: {
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 16,
    paddingHorizontal: espaco.m,
    paddingVertical: 6,
    backgroundColor: cores.fundo,
  },
  chipMarcado: { backgroundColor: cores.primaria, borderColor: cores.primaria },
  texto: { fontSize: 14, color: cores.texto },
  textoMarcado: { color: cores.sobrePrimaria, fontWeight: '600' },
});
