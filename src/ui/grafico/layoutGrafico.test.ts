import { escalaY, indiceMaisProximo, layoutGraficoPeso } from './layoutGrafico';

describe('escalaY', () => {
  it('arredonda os limites para passos limpos com no máximo 5 marcas', () => {
    expect(escalaY(79200, 80500)).toEqual({ minG: 79000, maxG: 80500, passoG: 500 });
    expect(escalaY(78000, 81500)).toEqual({ minG: 78000, maxG: 82000, passoG: 1000 });
    expect(escalaY(60000, 95000)).toEqual({ minG: 60000, maxG: 100000, passoG: 10000 });
    expect(escalaY(80000, 80300)).toEqual({ minG: 80000, maxG: 80500, passoG: 500 });
  });

  it('abre uma faixa quando todos os valores são iguais', () => {
    expect(escalaY(80000, 80000)).toEqual({ minG: 79000, maxG: 81000, passoG: 500 });
  });
});

describe('layoutGraficoPeso', () => {
  const area = { largura: 300, altura: 200 };
  const pontos = [
    { data: '2026-12-01', pesoG: 80000 },
    { data: '2026-12-03', pesoG: 79000 },
    { data: '2026-12-11', pesoG: 80500 },
  ];

  it('posiciona x pela distância em dias, do primeiro ao último', () => {
    const l = layoutGraficoPeso(pontos, area);
    const [a, b, c] = l.pontos;
    expect(a!.x).toBe(l.plot.esquerda);
    expect(c!.x).toBe(l.plot.direita);
    expect(b!.x).toBeCloseTo(l.plot.esquerda + (l.plot.direita - l.plot.esquerda) * 0.2);
  });

  it('posiciona y com o maior peso no alto', () => {
    const l = layoutGraficoPeso(pontos, area);
    const [a, b, c] = l.pontos;
    expect(c!.y).toBeLessThan(a!.y);
    expect(a!.y).toBeLessThan(b!.y);
  });

  it('gera marcas do eixo y em kg inteiros quando o passo é de 1 kg ou mais', () => {
    const l = layoutGraficoPeso(
      [
        { data: '2026-12-01', pesoG: 78000 },
        { data: '2026-12-02', pesoG: 81500 },
      ],
      area,
    );
    expect(l.marcasY.map((m) => m.rotulo)).toEqual(['78', '79', '80', '81', '82']);
    expect(l.marcasY[0]!.y).toBe(l.plot.base);
    expect(l.marcasY[4]!.y).toBe(l.plot.topo);
  });

  it('usa meio quilo nos rótulos quando o passo é de 500 g', () => {
    const l = layoutGraficoPeso(
      [
        { data: '2026-12-01', pesoG: 80000 },
        { data: '2026-12-02', pesoG: 80300 },
      ],
      area,
    );
    expect(l.marcasY.map((m) => m.rotulo)).toEqual(['80,0', '80,5']);
  });

  it('rotula o eixo x com a primeira e a última data', () => {
    const l = layoutGraficoPeso(pontos, area);
    expect(l.rotulosX).toEqual([
      { x: l.plot.esquerda, rotulo: '01/12' },
      { x: l.plot.direita, rotulo: '11/12' },
    ]);
  });

  it('gera o caminho da linha', () => {
    const l = layoutGraficoPeso(pontos, area);
    expect(l.caminho.startsWith(`M${l.pontos[0]!.x},${l.pontos[0]!.y}`)).toBe(true);
    expect(l.caminho.split('L')).toHaveLength(3);
  });
});

describe('indiceMaisProximo', () => {
  it('acha o ponto mais próximo no eixo x', () => {
    expect(indiceMaisProximo([10, 50, 90], 0)).toBe(0);
    expect(indiceMaisProximo([10, 50, 90], 35)).toBe(1);
    expect(indiceMaisProximo([10, 50, 90], 75)).toBe(2);
    expect(indiceMaisProximo([10, 50, 90], 500)).toBe(2);
  });
});
