/**
 * Regras do Campo Minado — lógica pura, sem React nem DOM.
 *
 * Funções puras: recebem um tabuleiro e devolvem um novo. Isso deixa o jogo
 * testável (dá pra simular partidas sem desenhar nada) e separa a regra da
 * tela. A aleatoriedade (onde ficam as minas) entra por uma função `rng`
 * passada de fora — Math.random em produção, previsível nos testes.
 */

export interface Celula {
  mina: boolean;
  revelada: boolean;
  bandeira: boolean;
  vizinhas: number; // quantas minas tocam esta célula (0 a 8)
}

export type Tabuleiro = Celula[][];
export type Rng = () => number;

/** Célula fechada e vazia. */
function celulaVazia(): Celula {
  return { mina: false, revelada: false, bandeira: false, vizinhas: 0 };
}

/** As oito posições vizinhas (na horizontal, vertical e diagonais). */
const VIZINHANCA = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1], [0, 1],
  [1, -1], [1, 0], [1, 1],
];

function dentro(tab: Tabuleiro, l: number, c: number): boolean {
  return l >= 0 && l < tab.length && c >= 0 && c < tab[0].length;
}

/**
 * Sorteia as posições das minas, evitando uma lista de células "seguras"
 * (normalmente a do primeiro clique e suas vizinhas). Devolve um conjunto de
 * índices achatados `linha * colunas + coluna`.
 */
export function sortearMinas(
  linhas: number,
  colunas: number,
  qtdMinas: number,
  seguras: number[],
  rng: Rng,
): Set<number> {
  const proibidas = new Set(seguras);
  // Todas as células onde a mina PODE cair.
  const candidatas: number[] = [];
  for (let i = 0; i < linhas * colunas; i++) {
    if (!proibidas.has(i)) candidatas.push(i);
  }

  // Embaralho parcial (Fisher-Yates): basta sortear as primeiras `qtdMinas`.
  const total = Math.min(qtdMinas, candidatas.length);
  for (let i = 0; i < total; i++) {
    const j = i + Math.floor(rng() * (candidatas.length - i));
    [candidatas[i], candidatas[j]] = [candidatas[j], candidatas[i]];
  }

  return new Set(candidatas.slice(0, total));
}

/**
 * Monta o tabuleiro a partir do tamanho e do conjunto de minas, já contando
 * quantas minas tocam cada célula.
 */
export function montar(linhas: number, colunas: number, minas: Set<number>): Tabuleiro {
  const tab: Tabuleiro = Array.from({ length: linhas }, (_, l) =>
    Array.from({ length: colunas }, (_, c) => {
      const cel = celulaVazia();
      cel.mina = minas.has(l * colunas + c);
      return cel;
    }),
  );

  // Conta os vizinhos minados de cada célula que não é mina.
  for (let l = 0; l < linhas; l++) {
    for (let c = 0; c < colunas; c++) {
      if (tab[l][c].mina) continue;
      let conta = 0;
      for (const [dl, dc] of VIZINHANCA) {
        if (dentro(tab, l + dl, c + dc) && tab[l + dl][c + dc].mina) conta++;
      }
      tab[l][c].vizinhas = conta;
    }
  }

  return tab;
}

/** Tabuleiro fechado e vazio (sem minas ainda — elas nascem no 1º clique). */
export function tabuleiroVazio(linhas: number, colunas: number): Tabuleiro {
  return Array.from({ length: linhas }, () =>
    Array.from({ length: colunas }, () => celulaVazia()),
  );
}

/** Cópia profunda do tabuleiro (cada célula é um objeto novo). */
function clonar(tab: Tabuleiro): Tabuleiro {
  return tab.map((linha) => linha.map((cel) => ({ ...cel })));
}

/**
 * Revela uma célula. Se ela não tem minas vizinhas (é "vazia"), abre em
 * cascata todas as células vazias conectadas e suas bordas — o famoso
 * flood-fill. Devolve o novo tabuleiro e se o jogador pisou numa mina.
 */
export function revelar(tab: Tabuleiro, l: number, c: number): { tab: Tabuleiro; perdeu: boolean } {
  const novo = clonar(tab);
  const alvo = novo[l][c];

  // Clique em célula já aberta ou com bandeira não faz nada.
  if (alvo.revelada || alvo.bandeira) return { tab: novo, perdeu: false };

  if (alvo.mina) {
    alvo.revelada = true;
    return { tab: novo, perdeu: true };
  }

  // Pilha de células a abrir; começa pela clicada.
  const pilha: Array<[number, number]> = [[l, c]];
  while (pilha.length > 0) {
    const [cl, cc] = pilha.pop()!;
    const cel = novo[cl][cc];
    if (cel.revelada || cel.bandeira || cel.mina) continue;

    cel.revelada = true;

    // Só continua a cascata a partir de células sem minas ao redor.
    if (cel.vizinhas === 0) {
      for (const [dl, dc] of VIZINHANCA) {
        if (dentro(novo, cl + dl, cc + dc)) pilha.push([cl + dl, cc + dc]);
      }
    }
  }

  return { tab: novo, perdeu: false };
}

/** Põe ou tira a bandeira de uma célula fechada. */
export function alternarBandeira(tab: Tabuleiro, l: number, c: number): Tabuleiro {
  const novo = clonar(tab);
  const cel = novo[l][c];
  if (!cel.revelada) cel.bandeira = !cel.bandeira;
  return novo;
}

/** Venceu quando todas as células SEM mina já foram reveladas. */
export function venceu(tab: Tabuleiro): boolean {
  return tab.every((linha) => linha.every((cel) => cel.mina || cel.revelada));
}

/** Abre todas as minas — usado pra mostrar o tabuleiro ao perder. */
export function revelarMinas(tab: Tabuleiro): Tabuleiro {
  const novo = clonar(tab);
  for (const linha of novo) {
    for (const cel of linha) {
      if (cel.mina) cel.revelada = true;
    }
  }
  return novo;
}

/** Quantas bandeiras estão no tabuleiro (pra mostrar minas restantes). */
export function contarBandeiras(tab: Tabuleiro): number {
  return tab.reduce(
    (acc, linha) => acc + linha.filter((cel) => cel.bandeira).length,
    0,
  );
}
