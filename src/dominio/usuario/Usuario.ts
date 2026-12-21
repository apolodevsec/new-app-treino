import { DataCalendario, DataISO } from '../comum/DataCalendario';
import { NormalizadorTexto } from '../comum/NormalizadorTexto';
import { erro, ok, Resultado } from '../comum/Resultado';

export const LIMITES_PERFIL = {
  nome: { min: 2, max: 50 },
  idade: { min: 13, max: 100 },
  alturaCm: { min: 100, max: 250 },
} as const;

/** O que a tela envia para criar ou editar o perfil. */
export interface DadosPerfil {
  nome: string;
  dataNascimento: string;
  alturaCm?: number | null;
}

/** Dados já validados e normalizados. */
export interface PerfilValido {
  nome: string;
  dataNascimento: DataISO;
  alturaCm: number | null;
}

export interface Usuario extends PerfilValido {
  id: string;
  criadoEmMs: number;
}

/** RN02, RN03 e RN04. `hoje` vem do Relogio (RT02). */
export function validarPerfil(dados: DadosPerfil, hoje: DataISO): Resultado<PerfilValido> {
  const nome = NormalizadorTexto.normalizar(dados.nome);
  if (nome.length === 0) return erro('NOME_OBRIGATORIO');
  const { min, max } = LIMITES_PERFIL.nome;
  if (nome.length < min || nome.length > max) return erro('NOME_TAMANHO_INVALIDO', { min, max });

  const { dataNascimento } = dados;
  if (!DataCalendario.ehValida(dataNascimento)) return erro('DATA_INVALIDA');
  if (DataCalendario.comparar(dataNascimento, hoje) > 0) return erro('DATA_NO_FUTURO');
  const idade = DataCalendario.idadeEmAnos(dataNascimento, hoje);
  const lim = LIMITES_PERFIL.idade;
  if (idade < lim.min || idade > lim.max) {
    return erro('IDADE_FORA_DA_FAIXA', { min: lim.min, max: lim.max });
  }

  const alturaCm = dados.alturaCm ?? null;
  if (alturaCm !== null) {
    const a = LIMITES_PERFIL.alturaCm;
    if (!Number.isInteger(alturaCm) || alturaCm < a.min || alturaCm > a.max) {
      return erro('ALTURA_FORA_DA_FAIXA', { min: a.min, max: a.max });
    }
  }

  return ok({ nome, dataNascimento, alturaCm });
}
