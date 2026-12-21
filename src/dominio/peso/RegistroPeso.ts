import { DataCalendario, DataISO } from '../comum/DataCalendario';
import { erro, ok, Resultado } from '../comum/Resultado';
import { Unidades } from '../comum/Unidades';

export const LIMITES_PESO_KG = { min: 20, max: 400 } as const;

export interface RegistroPeso {
  id: string;
  usuarioId: string;
  data: DataISO;
  pesoG: number;
}

export interface DadosRegistroPeso {
  pesoKg: number;
  data: string;
}

export interface ItemListaPeso {
  id: string;
  data: DataISO;
  pesoG: number;
  /** Diferença em gramas para o registro anterior; null no primeiro. */
  variacaoG: number | null;
}

/** RN06 e RN07. */
export function validarRegistroPeso(
  dados: DadosRegistroPeso,
  hoje: DataISO,
): Resultado<{ pesoG: number; data: DataISO }> {
  const { pesoKg, data } = dados;
  if (!Unidades.temNoMaximoUmaCasa(pesoKg)) return erro('PESO_INVALIDO');
  const { min, max } = LIMITES_PESO_KG;
  if (pesoKg < min || pesoKg > max) return erro('PESO_FORA_DA_FAIXA', { min, max });

  if (!DataCalendario.ehValida(data)) return erro('DATA_INVALIDA');
  if (DataCalendario.comparar(data, hoje) > 0) return erro('DATA_NO_FUTURO');

  return ok({ pesoG: Unidades.kgParaGramas(pesoKg), data });
}

/** RN09: do mais novo para o mais antigo, com a variação em relação ao registro anterior. */
export function calcularVariacoes(registros: readonly RegistroPeso[]): ItemListaPeso[] {
  const ordenados = [...registros].sort((a, b) => DataCalendario.comparar(b.data, a.data));
  return ordenados.map((r, i) => {
    const anterior = ordenados[i + 1];
    return {
      id: r.id,
      data: r.data,
      pesoG: r.pesoG,
      variacaoG: anterior ? r.pesoG - anterior.pesoG : null,
    };
  });
}
