import { Migracao } from './Migrador';

/**
 * Lista ordenada de migrações. Nunca altere uma migração já publicada:
 * acrescente uma nova versão no fim, com o seu teste no Migrador.test.ts.
 *
 * Convenções: pesos e cargas em gramas inteiras (RT04), datas de calendário
 * em `YYYY-MM-DD` (RT02), momentos em ms UTC + fuso em minutos (RT03),
 * booleanos como INTEGER 0/1.
 */
export const MIGRACOES: readonly Migracao[] = [
  {
    versao: 1,
    sql: `
      CREATE TABLE usuario (
        id              TEXT PRIMARY KEY,
        nome            TEXT NOT NULL,
        data_nascimento TEXT NOT NULL,
        altura_cm       INTEGER,
        criado_em       INTEGER NOT NULL
      );

      CREATE TABLE registro_peso (
        id         TEXT PRIMARY KEY,
        usuario_id TEXT NOT NULL REFERENCES usuario (id) ON DELETE CASCADE,
        data       TEXT NOT NULL,
        peso_g     INTEGER NOT NULL,
        UNIQUE (usuario_id, data)
      );

      CREATE TABLE exercicio (
        id             TEXT PRIMARY KEY,
        usuario_id     TEXT REFERENCES usuario (id) ON DELETE CASCADE,
        nome           TEXT NOT NULL,
        chave_nome     TEXT NOT NULL,
        grupo_muscular TEXT NOT NULL,
        padrao         INTEGER NOT NULL DEFAULT 0,
        arquivado      INTEGER NOT NULL DEFAULT 0,
        UNIQUE (usuario_id, chave_nome)
      );

      CREATE TABLE ficha (
        id         TEXT PRIMARY KEY,
        usuario_id TEXT NOT NULL REFERENCES usuario (id) ON DELETE CASCADE,
        nome       TEXT NOT NULL,
        criado_em  INTEGER NOT NULL
      );

      CREATE TABLE item_ficha (
        id           TEXT PRIMARY KEY,
        ficha_id     TEXT NOT NULL REFERENCES ficha (id) ON DELETE CASCADE,
        exercicio_id TEXT NOT NULL REFERENCES exercicio (id) ON DELETE RESTRICT,
        ordem        INTEGER NOT NULL,
        series_alvo  INTEGER NOT NULL,
        reps_alvo    INTEGER NOT NULL
      );
      CREATE INDEX idx_item_ficha_ficha ON item_ficha (ficha_id, ordem);

      CREATE TABLE sessao (
        id         TEXT PRIMARY KEY,
        usuario_id TEXT NOT NULL REFERENCES usuario (id) ON DELETE CASCADE,
        ficha_id   TEXT REFERENCES ficha (id) ON DELETE SET NULL,
        nome_ficha TEXT NOT NULL,
        inicio_ms  INTEGER NOT NULL,
        fim_ms     INTEGER,
        fuso_min   INTEGER NOT NULL,
        volume_g   INTEGER,
        status     TEXT NOT NULL CHECK (status IN ('em_andamento', 'finalizada'))
      );
      CREATE INDEX idx_sessao_usuario_inicio ON sessao (usuario_id, inicio_ms);
      CREATE UNIQUE INDEX idx_sessao_uma_em_andamento ON sessao (usuario_id)
        WHERE status = 'em_andamento';

      CREATE TABLE serie_executada (
        id             TEXT PRIMARY KEY,
        sessao_id      TEXT NOT NULL REFERENCES sessao (id) ON DELETE CASCADE,
        exercicio_id   TEXT NOT NULL,
        nome_exercicio TEXT NOT NULL,
        ordem          INTEGER NOT NULL,
        carga_g        INTEGER NOT NULL,
        reps           INTEGER NOT NULL,
        concluida      INTEGER NOT NULL DEFAULT 0,
        momento_ms     INTEGER
      );
      CREATE INDEX idx_serie_exercicio_momento ON serie_executada (exercicio_id, momento_ms);

      CREATE TABLE configuracao (
        chave TEXT PRIMARY KEY,
        valor TEXT NOT NULL
      );
    `,
  },
];
