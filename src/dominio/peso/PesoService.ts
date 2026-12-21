import { DataCalendario, DataISO } from '../comum/DataCalendario';
import { GeradorId } from '../comum/GeradorId';
import { Relogio } from '../comum/Relogio';
import { erro, ok, Resultado } from '../comum/Resultado';
import { UsuarioRepository } from '../usuario/UsuarioRepository';
import { PesoRepository } from './PesoRepository';
import {
  calcularVariacoes,
  ItemListaPeso,
  RegistroPeso,
  validarRegistroPeso,
} from './RegistroPeso';

export interface PontoGraficoPeso {
  data: DataISO;
  pesoG: number;
}

export class PesoService {
  constructor(
    private readonly repo: PesoRepository,
    private readonly usuarios: UsuarioRepository,
    private readonly relogio: Relogio,
    private readonly gerarId: GeradorId,
  ) {}

  hoje(): DataISO {
    return this.relogio.hoje();
  }

  /** RN06 a RN08. Sem `data`, registra para hoje. */
  async registrar(dados: { pesoKg: number; data?: string }): Promise<Resultado<RegistroPeso>> {
    const usuario = await this.usuarios.obter();
    if (!usuario) return erro('PERFIL_INEXISTENTE');

    const validado = validarRegistroPeso(
      { pesoKg: dados.pesoKg, data: dados.data ?? this.relogio.hoje() },
      this.relogio.hoje(),
    );
    if (!validado.ok) return validado;

    const { data, pesoG } = validado.valor;
    const existente = await this.repo.buscarPorData(usuario.id, data);
    const registro: RegistroPeso = {
      id: existente?.id ?? this.gerarId(),
      usuarioId: usuario.id,
      data,
      pesoG,
    };
    await this.repo.salvar(registro);
    return ok(registro);
  }

  /** RN09. */
  async listar(): Promise<ItemListaPeso[]> {
    return calcularVariacoes(await this.registros());
  }

  /** RN10: null com menos de 2 registros; senão, do mais antigo para o mais novo. */
  async serieParaGrafico(): Promise<PontoGraficoPeso[] | null> {
    const registros = await this.registros();
    if (registros.length < 2) return null;
    return registros
      .sort((a, b) => DataCalendario.comparar(a.data, b.data))
      .map(({ data, pesoG }) => ({ data, pesoG }));
  }

  private async registros(): Promise<RegistroPeso[]> {
    const usuario = await this.usuarios.obter();
    return usuario ? this.repo.listar(usuario.id) : [];
  }
}
