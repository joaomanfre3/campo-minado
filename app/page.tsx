"use client";

import { useCallback, useEffect, useState } from "react";
import { Bomb, Flag, Timer, RotateCcw, Trophy } from "lucide-react";
import { Board } from "@/components/Board";
import {
  tabuleiroVazio,
  sortearMinas,
  montar,
  revelar,
  alternarBandeira,
  venceu,
  revelarMinas,
  contarBandeiras,
  type Tabuleiro,
} from "@/lib/campo";
import { NIVEIS } from "@/lib/niveis";

const BEST_KEY = "campo-minado:recordes";
const rng = () => Math.random();

type Status = "pronto" | "jogando" | "venceu" | "perdeu";

export default function Home() {
  const [nivelIdx, setNivelIdx] = useState(0);
  const [tab, setTab] = useState<Tabuleiro | null>(null);
  const [status, setStatus] = useState<Status>("pronto");
  const [tempo, setTempo] = useState(0);
  const [modoBandeira, setModoBandeira] = useState(false);
  // Recorde (menor tempo) por nível.
  const [recordes, setRecordes] = useState<Record<string, number>>({});

  const nivel = NIVEIS[nivelIdx];

  // Cria um tabuleiro fechado (as minas só nascem no primeiro clique).
  const reiniciar = useCallback(() => {
    setTab(tabuleiroVazio(nivel.linhas, nivel.colunas));
    setStatus("pronto");
    setTempo(0);
  }, [nivel]);

  // Monta o jogo e lê os recordes salvos no cliente.
  useEffect(() => {
    setTab(tabuleiroVazio(nivel.linhas, nivel.colunas));
    setStatus("pronto");
    setTempo(0);
    try {
      const saved = localStorage.getItem(BEST_KEY);
      if (saved) setRecordes(JSON.parse(saved));
    } catch {
      // recordes corrompidos: ignora
    }
    // Recriar ao trocar de nível.
  }, [nivel]);

  // Cronômetro: corre enquanto está jogando.
  useEffect(() => {
    if (status !== "jogando") return;
    const id = setInterval(() => setTempo((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, [status]);

  // Ao vencer, grava o recorde do nível se o tempo for o melhor.
  useEffect(() => {
    if (status !== "venceu") return;
    setRecordes((prev) => {
      const atual = prev[nivel.id];
      if (atual !== undefined && atual <= tempo) return prev;
      const novo = { ...prev, [nivel.id]: tempo };
      localStorage.setItem(BEST_KEY, JSON.stringify(novo));
      return novo;
    });
  }, [status, tempo, nivel.id]);

  // Revela uma célula. No primeiro clique, as minas nascem aqui — sempre
  // evitando a célula clicada e suas vizinhas, pra abrir uma área limpa.
  const aoRevelar = useCallback(
    (l: number, c: number) => {
      if (!tab || status === "venceu" || status === "perdeu") return;

      let tabuleiro = tab;
      if (status === "pronto") {
        const seguras: number[] = [];
        for (let dl = -1; dl <= 1; dl++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nl = l + dl;
            const nc = c + dc;
            if (nl >= 0 && nl < nivel.linhas && nc >= 0 && nc < nivel.colunas) {
              seguras.push(nl * nivel.colunas + nc);
            }
          }
        }
        const minas = sortearMinas(nivel.linhas, nivel.colunas, nivel.minas, seguras, rng);
        tabuleiro = montar(nivel.linhas, nivel.colunas, minas);
        setStatus("jogando");
      }

      const { tab: revelado, perdeu } = revelar(tabuleiro, l, c);
      if (perdeu) {
        setTab(revelarMinas(revelado));
        setStatus("perdeu");
      } else if (venceu(revelado)) {
        setTab(revelado);
        setStatus("venceu");
      } else {
        setTab(revelado);
      }
    },
    [tab, status, nivel],
  );

  const aoBandeira = useCallback(
    (l: number, c: number) => {
      if (!tab || status === "venceu" || status === "perdeu") return;
      setTab(alternarBandeira(tab, l, c));
    },
    [tab, status],
  );

  if (!tab) return null;

  const minasRestantes = nivel.minas - contarBandeiras(tab);
  const recorde = recordes[nivel.id];

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col px-4 py-6">
      {/* Cabeçalho */}
      <header className="mb-4 flex items-center gap-2.5">
        <Bomb size={22} style={{ color: "var(--color-accent)" }} />
        <h1 className="text-lg font-bold tracking-tight">Campo Minado</h1>
      </header>

      {/* Níveis */}
      <div className="mb-3 flex gap-2">
        {NIVEIS.map((nv, i) => (
          <button
            key={nv.id}
            onClick={() => setNivelIdx(i)}
            className={`flex-1 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
              i === nivelIdx
                ? "border-[var(--color-accent)] bg-[var(--color-accent)]/10 text-[var(--color-ink)]"
                : "border-[var(--color-edge)] text-[var(--color-soft)] hover:text-[var(--color-ink)]"
            }`}
          >
            {nv.nome}
          </button>
        ))}
      </div>

      {/* Painel: minas restantes, tempo e recorde */}
      <div className="mb-3 flex items-center justify-between rounded-xl bg-[var(--color-panel)] px-4 py-2.5 text-sm shadow-sm">
        <span className="flex items-center gap-1.5 font-semibold tnum">
          <Flag size={15} style={{ color: "var(--color-accent)" }} />
          {minasRestantes}
        </span>
        <span className="flex items-center gap-1.5 font-semibold tnum">
          <Timer size={15} className="text-[var(--color-soft)]" />
          {tempo}s
        </span>
        <span className="flex items-center gap-1.5 text-[var(--color-soft)] tnum">
          <Trophy size={14} />
          {recorde !== undefined ? `${recorde}s` : "—"}
        </span>
      </div>

      {/* Tabuleiro */}
      <div className="relative">
        <Board
          tab={tab}
          colunas={nivel.colunas}
          onRevelar={aoRevelar}
          onBandeira={aoBandeira}
          modoBandeira={modoBandeira}
          travado={status === "venceu" || status === "perdeu"}
        />

        {(status === "venceu" || status === "perdeu") && (
          <div className="absolute inset-0 grid place-items-center rounded-xl bg-[var(--color-bg)]/75 backdrop-blur-sm">
            <div className="text-center">
              <p
                className="text-3xl font-extrabold"
                style={{ color: status === "venceu" ? "var(--color-accent)" : "var(--color-mina)" }}
              >
                {status === "venceu" ? "Você venceu! 🎉" : "Boom! 💥"}
              </p>
              <p className="mt-1 text-[var(--color-soft)]">
                {status === "venceu" ? `Em ${tempo} segundos` : "Você achou uma mina"}
              </p>
              <button
                onClick={reiniciar}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[var(--color-accent)] px-6 py-3 font-semibold text-white transition-transform hover:scale-105"
              >
                <RotateCcw size={18} />
                Jogar de novo
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Controles: modo bandeira (pro celular) e novo jogo */}
      <div className="mt-4 flex items-center gap-2">
        <button
          onClick={() => setModoBandeira((m) => !m)}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg border py-2.5 font-medium transition-colors ${
            modoBandeira
              ? "border-[var(--color-accent)] bg-[var(--color-accent)] text-white"
              : "border-[var(--color-edge)] text-[var(--color-soft)] hover:text-[var(--color-ink)]"
          }`}
        >
          <Flag size={16} />
          {modoBandeira ? "Modo bandeira ON" : "Modo bandeira"}
        </button>
        <button
          onClick={reiniciar}
          className="flex items-center justify-center gap-2 rounded-lg border border-[var(--color-edge)] px-4 py-2.5 font-medium text-[var(--color-ink)] transition-colors hover:border-[var(--color-accent)]"
        >
          <RotateCcw size={16} />
          Novo
        </button>
      </div>

      <p className="mt-3 text-center text-xs text-[var(--color-soft)]">
        Clique pra revelar · botão direito (ou o modo bandeira) pra marcar.
        O primeiro clique é sempre seguro.
      </p>
    </main>
  );
}
