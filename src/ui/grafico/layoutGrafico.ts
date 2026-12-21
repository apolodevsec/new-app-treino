import type { PontoGraficoPeso } from '../../dominio/peso/PesoService';
import { formatarKg } from '../formatos';

/** Passos limpos, em gramas, do menor para o maior. */
const PASSOS_G = [500, 1000, 2000, 5000, 10000, 20000, 50000, 100000];
const MAX_MARCAS = 5;
const MARGEM = { esquerda: 36, direita: 16, topo: 20, base: 24 };
const DIA_MS = 24 * 60 * 60 * 1000;

export interface EscalaY {
  minG: number;
  maxG: number;
  passoG: number;
}

/** Menor passo limpo cujos limites arredondados cabem em até 5 marcas. */
export function escalaY(menorG: number, maiorG: number): EscalaY {
  const [lo, hi] = menorG === maiorG ? [menorG - 1000, maiorG + 1000] : [menorG, maiorG];
  for (const passoG of PASSOS_G) {
    const minG = Math.floor(lo / passoG) * passoG;
    const maxG = Math.ceil(hi / passoG) * passoG;
    if ((maxG - minG) / passoG + 1 <= MAX_MARCAS) return { minG, maxG, passoG };
  }
  const passoG = PASSOS_G[PASSOS_G.length - 1]!;
  return { minG: Math.floor(lo / passoG) * passoG, maxG: Math.ceil(hi / passoG) * passoG, passoG };
}

function diaUtc(data: string): number {
  const [a, m, d] = data.split('-').map(Number);
  return Date.UTC(a!, m! - 1, d!) / DIA_MS;
}

function diaMes(data: string): string {
  const [, m, d] = data.split('-');
  return `${d}/${m}`;
}

export interface LayoutGraficoPeso {
  plot: { esquerda: number; direita: number; topo: number; base: number };
  pontos: (PontoGraficoPeso & { x: number; y: number })[];
  marcasY: { y: number; rotulo: string }[];
  rotulosX: { x: number; rotulo: string }[];
  caminho: string;
}

/** Geometria do gráfico de peso: x proporcional aos dias, y numa escala de passos limpos. */
export function layoutGraficoPeso(
  serie: readonly PontoGraficoPeso[],
  area: { largura: number; altura: number },
): LayoutGraficoPeso {
  const plot = {
    esquerda: MARGEM.esquerda,
    direita: area.largura - MARGEM.direita,
    topo: MARGEM.topo,
    base: area.altura - MARGEM.base,
  };
  const pesos = serie.map((p) => p.pesoG);
  const escala = escalaY(Math.min(...pesos), Math.max(...pesos));
  const y = (g: number) =>
    plot.base - ((g - escala.minG) / (escala.maxG - escala.minG)) * (plot.base - plot.topo);

  const dias = serie.map((p) => diaUtc(p.data));
  const primeiro = Math.min(...dias);
  const span = Math.max(...dias) - primeiro;
  const x = (dia: number) =>
    span === 0
      ? (plot.esquerda + plot.direita) / 2
      : plot.esquerda + ((dia - primeiro) / span) * (plot.direita - plot.esquerda);

  const pontos = serie.map((p, i) => ({ ...p, x: x(dias[i]!), y: y(p.pesoG) }));

  const inteiro = escala.passoG % 1000 === 0;
  const marcasY: LayoutGraficoPeso['marcasY'] = [];
  for (let g = escala.minG; g <= escala.maxG; g += escala.passoG) {
    marcasY.push({ y: y(g), rotulo: inteiro ? String(g / 1000) : formatarKg(g) });
  }

  const ini = pontos[0]!;
  const fim = pontos[pontos.length - 1]!;
  return {
    plot,
    pontos,
    marcasY,
    rotulosX: [
      { x: ini.x, rotulo: diaMes(ini.data) },
      { x: fim.x, rotulo: diaMes(fim.data) },
    ],
    caminho: pontos.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(''),
  };
}

export function indiceMaisProximo(xs: readonly number[], alvo: number): number {
  let melhor = 0;
  xs.forEach((x, i) => {
    if (Math.abs(x - alvo) < Math.abs(xs[melhor]! - alvo)) melhor = i;
  });
  return melhor;
}
