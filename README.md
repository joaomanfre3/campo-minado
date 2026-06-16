# Campo Minado

O clássico **Campo Minado** no navegador. Revele as células sem pisar nas minas, use os números como pista e marque as minas com bandeiras. Três níveis, cronômetro e recorde por dificuldade.

> Projeto de **estudo** — feito pra praticar a stack e mostrar como modelar a lógica de um jogo de forma limpa e testável.

## Recursos

- **Três níveis** — Fácil (9×9, 10 minas), Médio (12×12, 24) e Difícil (14×14, 40).
- **Primeiro clique sempre seguro** — as minas só nascem depois do primeiro clique, longe dele, pra você nunca perder de cara.
- **Revelação em cascata** — clicar numa célula vazia abre toda a área limpa em volta automaticamente (flood-fill).
- **Bandeiras** — botão direito no desktop, ou um "modo bandeira" pra marcar no celular.
- **Cronômetro e recorde** — o melhor tempo de cada nível fica salvo no navegador.

## Como a lógica foi pensada

A regra do jogo vive toda em `lib/campo.ts`, em **funções puras** separadas da tela:

- **`sortearMinas`** distribui as minas evitando uma lista de células seguras (a do primeiro clique e suas vizinhas), usando um embaralhamento de Fisher-Yates.
- **`montar`** conta, pra cada célula, quantas minas a tocam.
- **`revelar`** faz o **flood-fill**: ao abrir uma célula sem minas vizinhas, abre em cascata todas as vazias conectadas e suas bordas.

A aleatoriedade entra por uma função passada de fora, então dá pra **testar** simulando partidas inteiras. Validado com **19 testes**, cobrindo o sorteio (quantidade, unicidade, exclusão), a contagem de vizinhas, o flood-fill, as bandeiras, a vitória e o "primeiro clique nunca é mina".

## Stack

- [Next.js 16](https://nextjs.org/) (App Router)
- TypeScript
- Tailwind CSS v4
- [Lucide React](https://lucide.dev/) para os ícones

## Rodando localmente

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

## Estrutura

```
app/
  layout.tsx       Metadados, fontes e tema
  page.tsx         Níveis, cronômetro, primeiro clique seguro e recorde
  globals.css      Tema cinza-azulado
components/
  Board.tsx        Tabuleiro e células (revelar / bandeira)
lib/
  campo.ts         Regras do jogo (funções puras, testadas)
  niveis.ts        Níveis de dificuldade e cores dos números
```
