export type GeradorId = () => string;

/** IDs locais únicos o bastante para um único aparelho, sem dependências nativas. */
export const gerarId: GeradorId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
