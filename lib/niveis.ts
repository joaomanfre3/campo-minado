/**
 * Níveis de dificuldade e as cores clássicas dos números do Campo Minado.
 */

export interface Nivel {
  id: string;
  nome: string;
  linhas: number;
  colunas: number;
  minas: number;
}

export const NIVEIS: Nivel[] = [
  { id: "facil", nome: "Fácil", linhas: 9, colunas: 9, minas: 10 },
  { id: "medio", nome: "Médio", linhas: 12, colunas: 12, minas: 24 },
  { id: "dificil", nome: "Difícil", linhas: 14, colunas: 14, minas: 40 },
];

// Cor de cada número (1 a 8), seguindo a convenção clássica do jogo.
export const COR_NUMERO: Record<number, string> = {
  1: "#1d4ed8", // azul
  2: "#15803d", // verde
  3: "#dc2626", // vermelho
  4: "#1e3a8a", // azul-escuro
  5: "#9a3412", // marrom
  6: "#0f766e", // turquesa
  7: "#1f2937", // quase preto
  8: "#6b7280", // cinza
};
