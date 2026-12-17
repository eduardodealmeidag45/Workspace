import { useMemo, useState, useCallback } from 'react';

  

/* ============================================================

 * 1) HEXÁGONO

 * ============================================================ */

  

interface HexagonoProps {

  tamanho?: number;

  texto?: string;

  fill?: string;

  stroke?: string;

  strokeWidth?: number;

  textoCor?: string;

  className?: string;

}

  

const PATH_HEXAGONO =

  'M 42 5 L 108 5 Q 116 5 120 12 L 143 58 Q 146 65 143 72 ' +

  'L 120 118 Q 116 125 108 125 L 42 125 Q 34 125 30 118 ' +

  'L 7 72 Q 4 65 7 58 L 30 12 Q 34 5 42 5 Z';

  

const VIEW_W = 150;

const VIEW_H = 130;

  

export function HexagonoArredondado({

  tamanho = 150,

  texto = '',

  fill = '#ffffff',

  stroke = 'none',

  strokeWidth = 0,

  textoCor = '#000000',

  className,

}: HexagonoProps) {

  const largura = tamanho;

  const altura = tamanho * (VIEW_H / VIEW_W);

  

  return (

    <div

      className={className}

      style={{

        position: 'relative',

        width: `${largura}px`,

        height: `${altura}px`,

        display: 'flex',

        alignItems: 'center',

        justifyContent: 'center',

      }}

    >

      <svg

        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}

        style={{

          position: 'absolute',

          inset: 0,

          width: '100%',

          height: '100%',

          overflow: 'visible',

        }}

      >

        <path

          d={PATH_HEXAGONO}

          fill={fill}

          stroke={stroke}

          strokeWidth={strokeWidth}

          strokeLinejoin="round"

          style={{ transition: 'fill 0.2s ease' }}

        />

      </svg>

  

      {texto && (

        <span

          style={{

            position: 'relative',

            zIndex: 1,

            color: textoCor,

            fontWeight: 'bold',

            fontSize: `${Math.max(12, tamanho * 0.18)}px`,

            textAlign: 'center',

            padding: '0 12%',

            lineHeight: 1.2,

            pointerEvents: 'none',

            textShadow: textoCor === '#ffffff' ? '1px 1px 2px rgba(0,0,0,0.8)' : 'none',

          }}

        >

          {texto}

        </span>

      )}

    </div>

  );

}

  

/* ============================================================

 * 2) MAPA DE HEXÁGONOS

 * ============================================================ */

  

export interface HexagonoItem {

  col: number;

  row: number;

  texto?: string;

  fill?: string;

  textoCor?: string;

  onClick?: () => void;

}

  

interface MapaHexagonosProps {

  hexagonos: HexagonoItem[];

  tamanho?: number;

  gap?: number;

  fill?: string;

  stroke?: string;

  strokeWidth?: number;

  textoCor?: string;

  onClick?: (col: number, row: number) => void;

}

  

export function MapaHexagonos({

  hexagonos,

  tamanho = 80,

  gap = 0,

  fill = '#ff0000',

  stroke = '#ffffff',

  strokeWidth = 1.5,

  textoCor = '#000000',

  onClick,

}: MapaHexagonosProps) {

  const hexW = tamanho;

  const hexH = tamanho * (VIEW_H / VIEW_W);

  const colStep = hexW * 0.81 + gap;

  const rowStep = hexH + gap;

  const offsetColunaImpar = hexH / 2;

  

  const minCol = hexagonos.length > 0 ? Math.min(...hexagonos.map((h) => h.col)) : 0;

  const maxCol = hexagonos.length > 0 ? Math.max(...hexagonos.map((h) => h.col)) : 0;

  const minRow = hexagonos.length > 0 ? Math.min(...hexagonos.map((h) => h.row)) : 0;

  const maxRow = hexagonos.length > 0 ? Math.max(...hexagonos.map((h) => h.row)) : 0;

  

  const larguraTotal = colStep * (maxCol - minCol) + hexW;

  const alturaTotal = rowStep * (maxRow - minRow) + hexH + offsetColunaImpar;

  

  return (

    <div

      style={{

        position: 'relative',

        width: `${larguraTotal}px`,

        height: `${alturaTotal}px`,

      }}

    >

      {hexagonos.map(

        ({ col, row, texto, fill: fillItem, textoCor: textoCorItem, onClick: onClickItem }) => {

          const x = (col - minCol) * colStep;

          const y = (row - minRow) * rowStep + (col % 2 === 1 ? offsetColunaImpar : 0);

  

          const corFundo = fillItem ?? fill;

          const clicavel = Boolean(onClickItem ?? onClick);

  

          const handleClick = clicavel

            ? () => {

                if (onClickItem) onClickItem();

                else onClick?.(col, row);

              }

            : undefined;

  

          return (

            <div

              key={`${col}-${row}`}

              style={{

                position: 'absolute',

                left: `${x}px`,

                top: `${y}px`,

                cursor: clicavel ? 'pointer' : 'default',

                // Adicionando pointer-events explícito para garantir o clique

                pointerEvents: clicavel ? 'auto' : 'none',

              }}

              onClick={handleClick}

              // Hover controlado via CSS inline no container

              onMouseEnter={(e) => {

                if (!clicavel) return;

                const path = e.currentTarget.querySelector('path');

                if (path) path.style.filter = 'brightness(1.3)';

              }}

              onMouseLeave={(e) => {

                if (!clicavel) return;

                const path = e.currentTarget.querySelector('path');

                if (path) path.style.filter = 'none';

              }}

            >

              <HexagonoArredondado

                tamanho={tamanho}

                texto={texto}

                fill={corFundo}

                stroke={stroke}

                strokeWidth={strokeWidth}

                textoCor={textoCorItem ?? textoCor}

              />

            </div>

          );

        }

      )}

    </div>

  );

}

  

/* ============================================================

 * 3) LÓGICA DO JOGO

 * ============================================================ */

  

type Cor = 'R' | 'B' | 'P' | 'O' | 'G' | 'W' | 'Y' | null;

  

interface Painel {

  col: number;

  row: number;

  cor: Cor;

  vida?: number;

}

  

const CORES_HEX: Record<string, { fill: string; texto: string }> = {

  R: { fill: '#ef4444', texto: '#ffffff' }, // Vermelho

  B: { fill: '#3b82f6', texto: '#ffffff' }, // Azul

  P: { fill: '#a855f7', texto: '#ffffff' }, // Roxo

  O: { fill: '#f97316', texto: '#ffffff' }, // Laranja

  G: { fill: '#22c55e', texto: '#ffffff' }, // Verde

  W: { fill: '#ffffff', texto: '#000000' }, // Branco

  Y: { fill: '#eab308', texto: '#000000' }, // Amarelo

  null: { fill: '#1b1b1b', texto: '#ffffff' }, // Vazio

};

  

const PALETA: Cor[] = ['R', 'B', 'P', 'O', 'G', 'W', 'Y'];

  

const FUNDO = '#000000';

const TAMANHO_HEX = 70;

const ALVO_W = 1600;

const ALVO_H = 900;

  

function getVizinhos(col: number, row: number) {

  const isOdd = col % 2 !== 0;

  return [

    { c: col, r: row - 1 }, // Cima

    { c: col, r: row + 1 }, // Baixo

    { c: col - 1, r: row + (isOdd ? 1 : 0) }, // Esquerda-Cima

    { c: col - 1, r: row + (isOdd ? 0 : -1) }, // Esquerda-Baixo

    { c: col + 1, r: row + (isOdd ? 1 : 0) }, // Direita-Cima

    { c: col + 1, r: row + (isOdd ? 0 : -1) }, // Direita-Baixo

  ];

}

  

export function App() {

  const [cliquesTotais, setCliquesTotais] = useState(0);

  const [painéis, setPainéis] = useState<Record<string, Painel>>({});

  const [pontosTotais, setPontosTotais] = useState(0);

  

  // Gera o grid inicial (todos vazios)

  const gridBase = useMemo(() => {

    const colunas = Math.ceil(ALVO_W / (TAMANHO_HEX * 0.81)) + 2;

    const linhas = Math.ceil(ALVO_H / (TAMANHO_HEX * (VIEW_H / VIEW_W))) + 2;

    const g: Record<string, Painel> = {};

    for (let c = 0; c < colunas; c++) {

      for (let r = 0; r < linhas; r++) {

        g[`${c},${r}`] = { col: c, row: r, cor: null };

      }

    }

    return g;

  }, []);

  

  // Como não usamos mais duas camadas, combinamos o grid base com os painéis ativos

  const todosOsHexagonos = useMemo(() => {

    const lista: HexagonoItem[] = Object.values(gridBase).map((p) => {

      const painelAtual = painéis[`${p.col},${p.row}`] || p;

      return {

        col: p.col,

        row: p.row,

        fill: CORES_HEX[painelAtual.cor || 'null'].fill,

        textoCor: CORES_HEX[painelAtual.cor || 'null'].texto,

        texto: painelAtual.cor === 'G' ? (painelAtual.vida?.toString() || '') : '',

      };

    });

    return lista;

  }, [gridBase, painéis]);

  

  const calcularPontosPassivos = useCallback((estadoAtual: Record<string, Painel>) => {

    let pts = 0;

    const totalAmarelos = Object.values(estadoAtual).filter((p) => p.cor === 'Y').length;

    pts += Math.floor(totalAmarelos / 6);

  

    Object.values(estadoAtual).forEach((p) => {

      if (!p.cor) return;

      const vizinhos = getVizinhos(p.col, p.row);

      const vizinhosPreenchidos = vizinhos.map((v) => estadoAtual[`${v.c},${v.r}`]).filter((v) => v && v.cor !== null);

      const vizinhosVazios = vizinhos.map((v) => estadoAtual[`${v.c},${v.r}`]).filter((v) => v && v.cor === null);

  

      switch (p.cor) {

        case 'R':

          if (vizinhosPreenchidos.some((v) => v.cor === 'R')) pts += 1;

          break;

        case 'B':

          if (vizinhosPreenchidos.length === 0) pts += 1;

          break;

        case 'P':

          if (vizinhosPreenchidos.length === 6) pts += 1;

          break;

        case 'O':

          if (vizinhosVazios.length >= 1) pts += 1;

          break;

      }

    });

  

    return pts;

  }, []);

  

  const resetar = useCallback(() => {

    setCliquesTotais(0);

    setPontosTotais(0);

    setPainéis({});

  }, []);

  

  const handleClick = (col: number, row: number) => {

    const proximoClique = cliquesTotais + 1;

    // Se o jogador estourou o limite, o JOGO RESETA.

    // A ação do clique que estourou o limite não é processada, apenas o reset.

    if (proximoClique > 100) {

      resetar();

      return;

    }

  

    const novosPainéis = { ...painéis };

    const chave = `${col},${row}`;

    const painelAtual = novosPainéis[chave] || { col, row, cor: null };

    const corSorteada = PALETA[Math.floor(Math.random() * PALETA.length)];

    let ptsCliqueGanhos = 0;

    let processado = false;

  

    // 1. Regra do Branco

    if (painelAtual.cor === 'W') {

      ptsCliqueGanhos += 1;

      // 16% de chance de destruir vizinho

      if (Math.random() < 0.16) {

        const vizinhos = getVizinhos(col, row).map((v) => `${v.c},${v.r}`);

        const vizinhosValidos = vizinhos.filter((v) => novosPainéis[v] && novosPainéis[v].cor !== null);

        if (vizinhosValidos.length > 0) {

          const alvo = vizinhosValidos[Math.floor(Math.random() * vizinhosValidos.length)];

          novosPainéis[alvo] = { ...novosPainéis[alvo], cor: null };

        }

      }

      // Branco troca para a nova cor

      novosPainéis[chave] = {

        ...painelAtual,

        cor: corSorteada,

        vida: corSorteada === 'G' ? Math.floor(Math.random() * 6) + 1 : undefined,

      };

      if (corSorteada === 'G' || corSorteada === 'W') ptsCliqueGanhos += 1;

      processado = true;

    }

  

    // 2. Regra do Verde

    if (painelAtual.cor === 'G' && !processado) {

      ptsCliqueGanhos += 1;

      const vida = painelAtual.vida ?? 3;

      if (vida - 1 <= 0) {

        novosPainéis[chave] = { ...painelAtual, cor: null, vida: undefined };

      } else {

        novosPainéis[chave] = { ...painelAtual, vida: vida - 1 };

      }

      processado = true;

    }

  

    // 3. Troca / Desbloqueio Normal (Hexágono vazio ou outras cores)

    if (!processado) {

      novosPainéis[chave] = {

        ...painelAtual,

        cor: corSorteada,

        vida: corSorteada === 'G' ? Math.floor(Math.random() * 6) + 1 : undefined,

      };

      if (corSorteada === 'G' || corSorteada === 'W') {

        ptsCliqueGanhos += 1;

      }

    }

  

    setCliquesTotais(proximoClique);

    setPainéis(novosPainéis);

    // Atualiza pontuação passiva baseada no novo estado + ganhos do clique

    const ptsPassivos = calcularPontosPassivos(novosPainéis);

    setPontosTotais((prev) => prev + ptsCliqueGanhos + ptsPassivos);

  };

  

  return (

    <main

      style={{

        width: '100vw',

        height: '100vh',

        backgroundColor: FUNDO,

        overflow: 'hidden',

        display: 'flex',

        fontFamily: 'system-ui, sans-serif',

      }}

    >

      {/* Painel de Pontos */}

      <div

        style={{

          width: '300px',

          backgroundColor: '#111',

          color: '#fff',

          padding: '20px',

          display: 'flex',

          flexDirection: 'column',

          borderRight: '1px solid #333',

          zIndex: 10,

        }}

      >

        <h2 style={{ margin: '0 0 16px 0', fontSize: '20px' }}>Placar</h2>

        <div style={{ fontSize: '48px', fontWeight: 'bold', color: '#22c55e', marginBottom: '8px' }}>

          {pontosTotais} <span style={{ fontSize: '20px', color: '#888' }}>pts</span>

        </div>

        <div style={{ fontSize: '14px', color: '#aaa', marginBottom: '24px' }}>

          Cliques: {cliquesTotais}/100

        </div>

  

        <div style={{ fontSize: '12px', display: 'flex', flexDirection: 'column', gap: '8px', color: '#888' }}>

          <div style={{ color: '#ef4444' }}><strong>RED</strong> Ao lado de um igual.</div>

          <div style={{ color: '#3b82f6' }}><strong>BLUE</strong> Isolado.</div>

          <div style={{ color: '#a855f7' }}><strong>PURPLE</strong> Cercado (6 cheios).</div>

          <div style={{ color: '#f97316' }}><strong>ORANGE</strong> 1+ quadrado vazio.</div>

          <div style={{ color: '#22c55e' }}><strong>GREEN</strong> 1pt/clique. Quebra em 1-6.</div>

          <div style={{ color: '#ffffff' }}><strong>WHITE</strong> 1pt/clique. 16% destroy.</div>

          <div style={{ color: '#eab308' }}><strong>YELLOW</strong> +1pt a cada 6 amarelos.</div>

        </div>

      </div>

  

      {/* Jogo 16:9 Cover */}

      <div style={{ flex: 1, position: 'relative', overflow: 'hidden', backgroundColor: '#000' }}>

        <div

          style={{

            width: `max(100vw - 300px, calc(100vh * 16 / 9))`,

            height: `max(100vh, calc((100vw - 300px) * 9 / 16))`,

            position: 'relative',

          }}

        >

          <div

            style={{

              position: 'absolute',

              left: '50%',

              top: '50%',

              transform: 'translate(-50%, -50%)',

            }}

          >

            {/* Renderização unificada numa única camada interativa */}

            <MapaHexagonos

              hexagonos={todosOsHexagonos}

              tamanho={TAMANHO_HEX}

              gap={0}

              stroke="#000"

              strokeWidth={1}

              onClick={handleClick}

            />

          </div>

        </div>

      </div>

    </main>

  );

}

  

export default App;