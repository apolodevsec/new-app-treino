/**
 * RT01: normalização de nomes (perfil, exercício, ficha).
 * `normalizar` produz o nome exibido; `chave` produz a chave de unicidade.
 */
export const NormalizadorTexto = {
  normalizar(texto: string): string {
    return texto.trim().replace(/\s+/g, ' ');
  },

  chave(texto: string): string {
    return NormalizadorTexto.normalizar(texto)
      .normalize('NFD')
      .replace(/\p{M}/gu, '')
      .toLowerCase();
  },
};
