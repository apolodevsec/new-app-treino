import { useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';

import type { PontoGraficoPeso } from '../../dominio/peso/PesoService';
import { dataIsoParaBr, formatarKg } from '../formatos';
import { cores, espaco } from '../tema';
import { indiceMaisProximo, layoutGraficoPeso } from './layoutGrafico';

const ALTURA = 180;
const LARGURA_INICIAL = 320;
/** Acima disso, os marcadores somem e só o último fica (a linha carrega a forma). */
const MAX_MARCADORES = 31;

/**
 * RN10: evolução do peso, uma série só (sem legenda). Linha de 2px, marcadores de 8px
 * com anel da cor do fundo, grade de 1px discreta, rótulo direto só no último ponto.
 * Tocar no gráfico mostra data e peso do ponto mais próximo; a lista abaixo é a tabela.
 */
export function GraficoPeso({ serie }: { serie: readonly PontoGraficoPeso[] }) {
  const [largura, setLargura] = useState(LARGURA_INICIAL);
  const [selecionado, setSelecionado] = useState<number | null>(null);
  const l = layoutGraficoPeso(serie, { largura, altura: ALTURA });
  const ultimo = l.pontos[l.pontos.length - 1]!;
  const primeiro = l.pontos[0]!;
  const ponto = selecionado === null ? null : l.pontos[selecionado]!;
  const comMarcadores = l.pontos.length <= MAX_MARCADORES;

  const descricao =
    `Gráfico da evolução do peso, de ${formatarKg(primeiro.pesoG)} kg em ${dataIsoParaBr(primeiro.data)}` +
    ` a ${formatarKg(ultimo.pesoG)} kg em ${dataIsoParaBr(ultimo.data)}`;

  return (
    <View onLayout={(e: LayoutChangeEvent) => setLargura(e.nativeEvent.layout.width)}>
      <Text style={estilos.dica}>
        {ponto
          ? `${dataIsoParaBr(ponto.data)} · ${formatarKg(ponto.pesoG)} kg`
          : 'Toque no gráfico para ver um registro'}
      </Text>
      <Pressable
        aria-label={descricao}
        onPress={(e) =>
          setSelecionado(
            indiceMaisProximo(
              l.pontos.map((p) => p.x),
              e.nativeEvent.locationX,
            ),
          )
        }
      >
        <Svg width={largura} height={ALTURA}>
          {l.marcasY.map((m) => (
            <Line
              key={`g${m.rotulo}`}
              x1={l.plot.esquerda}
              x2={l.plot.direita}
              y1={m.y}
              y2={m.y}
              stroke={cores.grade}
              strokeWidth={1}
            />
          ))}
          {l.marcasY.map((m) => (
            <SvgText
              key={`t${m.rotulo}`}
              x={l.plot.esquerda - 6}
              y={m.y + 4}
              fontSize={11}
              fill={cores.textoSuave}
              textAnchor="end"
            >
              {m.rotulo}
            </SvgText>
          ))}
          {l.rotulosX.map((r, i) => (
            <SvgText
              key={`x${i}`}
              x={r.x}
              y={ALTURA - 6}
              fontSize={11}
              fill={cores.textoSuave}
              textAnchor={i === 0 ? 'start' : 'end'}
            >
              {r.rotulo}
            </SvgText>
          ))}
          {ponto && (
            <Line
              x1={ponto.x}
              x2={ponto.x}
              y1={l.plot.topo}
              y2={l.plot.base}
              stroke={cores.textoSuave}
              strokeWidth={1}
            />
          )}
          <Path d={l.caminho} stroke={cores.primaria} strokeWidth={2} fill="none" />
          {(comMarcadores ? l.pontos : [ultimo]).map((p) => (
            <Circle
              key={p.data}
              cx={p.x}
              cy={p.y}
              r={4}
              fill={cores.primaria}
              stroke={cores.fundo}
              strokeWidth={2}
            />
          ))}
          {ponto && (
            <Circle
              cx={ponto.x}
              cy={ponto.y}
              r={6}
              fill={cores.primaria}
              stroke={cores.fundo}
              strokeWidth={2}
            />
          )}
          <SvgText
            x={ultimo.x}
            y={ultimo.y - 10}
            fontSize={12}
            fontWeight="600"
            fill={cores.texto}
            textAnchor="end"
          >
            {`${formatarKg(ultimo.pesoG)} kg`}
          </SvgText>
        </Svg>
      </Pressable>
    </View>
  );
}

const estilos = StyleSheet.create({
  dica: { fontSize: 13, color: cores.textoSuave, marginBottom: espaco.xs, minHeight: 18 },
});
