import { useCallback } from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { FichaService } from '../../dominio/ficha/FichaService';
import { EstadoCarregando, EstadoErro } from '../componentes/Estados';
import { MensagensErro } from '../MensagensErro';
import { cores, espaco } from '../tema';
import { useCarregamento } from '../useCarregamento';

interface Props {
  fichaService: FichaService;
  /** Muda quando a tela volta a ficar visível, para recarregar a lista. */
  sinalRecarga: number;
  aoAbrirFicha: (id: string | null) => void;
  aoAbrirCatalogo: () => void;
}

function quantos(n: number): string {
  return n === 1 ? '1 exercício' : `${n} exercícios`;
}

export function TreinosTela({ fichaService, sinalRecarga, aoAbrirFicha, aoAbrirCatalogo }: Props) {
  const carregar = useCallback(() => {
    void sinalRecarga;
    return fichaService.listar();
  }, [fichaService, sinalRecarga]);
  const { estado, tentarDeNovo } = useCarregamento(carregar);

  return (
    <ScrollView contentContainerStyle={estilos.conteudo}>
      <Text role="heading" style={estilos.titulo}>
        Fichas de treino
      </Text>

      {estado.tipo === 'carregando' && <EstadoCarregando />}
      {estado.tipo === 'erro' && (
        <EstadoErro mensagem={MensagensErro.falhaInesperada()} aoTentarDeNovo={tentarDeNovo} />
      )}
      {estado.tipo === 'pronto' && estado.valor.length === 0 && (
        <>
          <Text style={estilos.vazio}>Nenhuma ficha ainda.</Text>
          <Botao texto="Criar primeira ficha" onPress={() => aoAbrirFicha(null)} principal />
        </>
      )}
      {estado.tipo === 'pronto' && estado.valor.length > 0 && (
        <>
          {estado.valor.map((f) => (
            <Pressable
              key={f.id}
              role="button"
              aria-label={`${f.nome}, ${quantos(f.quantidadeExercicios)}`}
              onPress={() => aoAbrirFicha(f.id)}
              style={({ pressed }) => [estilos.cartao, pressed && estilos.pressionado]}
            >
              <Text style={estilos.nomeFicha}>{f.nome}</Text>
              <Text style={estilos.detalhe}>{quantos(f.quantidadeExercicios)}</Text>
            </Pressable>
          ))}
          <Botao texto="Nova ficha" onPress={() => aoAbrirFicha(null)} principal />
        </>
      )}

      <Botao texto="Catálogo de exercícios" onPress={aoAbrirCatalogo} />
    </ScrollView>
  );
}

function Botao({
  texto,
  onPress,
  principal = false,
}: {
  texto: string;
  onPress: () => void;
  principal?: boolean;
}) {
  return (
    <Pressable
      role="button"
      aria-label={texto}
      onPress={onPress}
      style={({ pressed }) => [
        principal ? estilos.botao : estilos.botaoSecundario,
        pressed && estilos.pressionado,
      ]}
    >
      <Text style={principal ? estilos.textoBotao : estilos.textoBotaoSecundario}>{texto}</Text>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  conteudo: { padding: espaco.m, gap: espaco.m, flexGrow: 1 },
  titulo: { fontSize: 22, fontWeight: '700', color: cores.texto },
  vazio: { fontSize: 15, color: cores.textoSuave, textAlign: 'center', marginTop: espaco.l },
  cartao: {
    padding: espaco.m,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 8,
    gap: espaco.xs,
    backgroundColor: cores.fundo,
  },
  nomeFicha: { fontSize: 17, fontWeight: '600', color: cores.texto },
  detalhe: { fontSize: 14, color: cores.textoSuave },
  pressionado: { opacity: 0.7 },
  botao: {
    backgroundColor: cores.primaria,
    borderRadius: 8,
    paddingVertical: espaco.m,
    alignItems: 'center',
  },
  textoBotao: { color: cores.sobrePrimaria, fontSize: 16, fontWeight: '600' },
  botaoSecundario: {
    borderWidth: 1,
    borderColor: cores.primaria,
    borderRadius: 8,
    paddingVertical: espaco.m,
    alignItems: 'center',
  },
  textoBotaoSecundario: { color: cores.primaria, fontSize: 16, fontWeight: '600' },
});
