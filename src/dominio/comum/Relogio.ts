import { DataCalendario, DataISO } from './DataCalendario';

/** RT02 e RT03: fonte única de "agora" e "hoje", trocável nos testes. */
export interface Relogio {
  /** Momento atual em milissegundos UTC. */
  agoraMs(): number;
  /** Data local do aparelho, `YYYY-MM-DD`. */
  hoje(): DataISO;
  /** Fuso local em minutos (ex.: -180 para UTC-3). */
  fusoMinutos(): number;
}

export class RelogioSistema implements Relogio {
  agoraMs(): number {
    return Date.now();
  }

  hoje(): DataISO {
    return DataCalendario.deDate(new Date());
  }

  fusoMinutos(): number {
    return -new Date().getTimezoneOffset();
  }
}

export class RelogioFalso implements Relogio {
  private ms: number;

  constructor(
    inicio: Date,
    private readonly fuso: number = -inicio.getTimezoneOffset(),
  ) {
    this.ms = inicio.getTime();
  }

  agoraMs(): number {
    return this.ms;
  }

  hoje(): DataISO {
    return DataCalendario.deDate(new Date(this.ms));
  }

  fusoMinutos(): number {
    return this.fuso;
  }

  avancarMs(ms: number): void {
    this.ms += ms;
  }

  definir(d: Date): void {
    this.ms = d.getTime();
  }
}
