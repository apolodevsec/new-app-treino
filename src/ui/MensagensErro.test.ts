import { CodigoErro } from '../dominio/comum/Resultado';
import { MensagensErro } from './MensagensErro';

describe('MensagensErro (RT05)', () => {
  it('traduz um código simples', () => {
    expect(MensagensErro.traduzir({ codigo: 'NOME_OBRIGATORIO', dados: {} })).toBe(
      'Informe o nome.',
    );
  });

  it('usa os dados do erro na mensagem', () => {
    expect(
      MensagensErro.traduzir({ codigo: 'NOME_TAMANHO_INVALIDO', dados: { min: 2, max: 50 } }),
    ).toBe('O nome deve ter de 2 a 50 caracteres.');
    expect(
      MensagensErro.traduzir({ codigo: 'ALTURA_FORA_DA_FAIXA', dados: { min: 100, max: 250 } }),
    ).toBe('A altura deve ficar entre 100 e 250 cm.');
  });

  it('mostra limites de peso em kg com uma casa decimal', () => {
    expect(
      MensagensErro.traduzir({ codigo: 'PESO_FORA_DA_FAIXA', dados: { min: 20, max: 400 } }),
    ).toBe('O peso deve ficar entre 20,0 e 400,0 kg.');
    expect(MensagensErro.traduzir({ codigo: 'PESO_INVALIDO', dados: {} })).toBe(
      'Informe o peso em kg, com no máximo uma casa decimal (ex.: 72,5).',
    );
  });

  it('tem uma mensagem não vazia para todo código', () => {
    const codigos = Object.keys(MensagensErro.mensagens) as CodigoErro[];
    for (const codigo of codigos) {
      expect(MensagensErro.traduzir({ codigo, dados: { min: 1, max: 2 } })).toMatch(/\S/);
    }
  });

  it('traduz falhas inesperadas sem expor detalhes técnicos', () => {
    expect(MensagensErro.falhaInesperada()).toBe('Algo deu errado. Tente de novo.');
  });
});
