"use client";

import { Bomb, Flag } from "lucide-react";
import type { Tabuleiro, Celula } from "@/lib/campo";
import { COR_NUMERO } from "@/lib/niveis";

interface BoardProps {
  tab: Tabuleiro;
  colunas: number;
  // Clique normal (revelar) e marcação de bandeira.
  onRevelar: (l: number, c: number) => void;
  onBandeira: (l: number, c: number) => void;
  // No modo bandeira (útil no celular), o toque marca em vez de revelar.
  modoBandeira: boolean;
  travado: boolean; // jogo acabou: não aceita mais cliques
}

export function Board({ tab, colunas, onRevelar, onBandeira, modoBandeira, travado }: BoardProps) {
  return (
    <div
      className="sem-menu grid gap-[3px] rounded-xl bg-[var(--color-edge)] p-[3px]"
      style={{ gridTemplateColumns: `repeat(${colunas}, minmax(0, 1fr))` }}
    >
      {tab.map((linha, l) =>
        linha.map((cel, c) => (
          <Cell
            key={`${l}-${c}`}
            cel={cel}
            onRevelar={() => !travado && (modoBandeira ? onBandeira(l, c) : onRevelar(l, c))}
            onBandeira={() => !travado && onBandeira(l, c)}
          />
        )),
      )}
    </div>
  );
}

function Cell({
  cel,
  onRevelar,
  onBandeira,
}: {
  cel: Celula;
  onRevelar: () => void;
  onBandeira: () => void;
}) {
  // Marcação de bandeira pelo botão direito (desktop).
  const aoContexto = (e: React.MouseEvent) => {
    e.preventDefault();
    onBandeira();
  };

  if (!cel.revelada) {
    return (
      <button
        onClick={onRevelar}
        onContextMenu={aoContexto}
        className="grid aspect-square place-items-center rounded-[3px] bg-[var(--color-fechada)] transition-colors hover:bg-[var(--color-fechada-hi)]"
      >
        {cel.bandeira && <Flag size={14} style={{ color: "var(--color-accent)" }} fill="var(--color-accent)" />}
      </button>
    );
  }

  // Revelada e com mina.
  if (cel.mina) {
    return (
      <div className="grid aspect-square place-items-center rounded-[3px] bg-[var(--color-mina)]/20">
        <Bomb size={15} style={{ color: "var(--color-mina)" }} />
      </div>
    );
  }

  // Revelada e vazia/numérica.
  return (
    <div className="grid aspect-square place-items-center rounded-[3px] bg-[var(--color-aberta)] font-mono text-sm font-bold">
      {cel.vizinhas > 0 && <span style={{ color: COR_NUMERO[cel.vizinhas] }}>{cel.vizinhas}</span>}
    </div>
  );
}
