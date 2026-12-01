import React from 'react';

/* ============================================================
 * 1) HEXÁGONO (seu componente original — só ajustei o tipo do path)
 * ============================================================ */

interface HexagonoProps {
  tamanho?: number;
  texto?: string;
  /** Cor de preenchimento do hexágono. */
  fill?: string;
  /** Cor da borda. Use "none" para remover. */
  stroke?: string;
  /** Espessura da borda em px. */
  strokeWidth?: number;
  /** Cor do texto. */
  textoCor?: string;
  /** Classes extras no wrapper. */
  className?: string;
}

// Path original do seu hexágono (viewBox 150×130)
const PATH_HEXAGONO =
  'M 42 5 L 108 5 Q 116 5 120 12 L 143 58 Q 146 65 143 72 ' +
  'L 120 118 Q 116 125 108 125 L 42 125 Q 34 125 30 118 ' +
  'L 7 72 Q 4 65 7 58 L 30 12 Q 34 5 42 5 Z';

// Proporções do path original
const VIEW_W = 150;
const VIEW_H = 130;

export function HexagonoArredondado({
  tamanho = 150,
  texto = 'Conteúdo',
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
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}
      >
        <path
          d={PATH_HEXAGONO}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
      </svg>

      {texto && (
        <span
          style={{
            position: 'relative',
            zIndex: 1,
            color: textoCor,
            fontWeight: 'bold',
            fontSize: `${Math.max(12, tamanho * 0.095)}px`,
            textAlign: 'center',
            padding: '0 12%',
            lineHeight: 1.2,
            pointerEvents: 'none',
          }}
        >
          {texto}
        </span>
      )}
    </div>
  );
}

/* ============================================================
 * 2) MAPA DE HEXÁGONOS — encaixe perfeito e configurável
 * ============================================================ */

interface MapaHexagonosProps {
  /** Quantas colunas. */
  colunas?: number;
  /** Quantas linhas por coluna. */
  linhas?: number;
  /** Tamanho base de cada hexágono (largura em px). */
  tamanho?: number;
  /**
   * Espaço EXTRA entre hexágonos em px.
   * 0 = encaixe perfeito (colados). >0 = afasta proporcionalmente.
   */
  gap?: number;
  /** Cor de preenchimento. Aceita função (col,row) para variação. */
  fill?: string | ((col: number, row: number) => string);
  /** Cor da borda. */
  stroke?: string;
  /** Espessura da borda. */
  strokeWidth?: number;
  /** Cor do texto. */
  textoCor?: string;
  /** Função para gerar o texto de cada hexágono. */
  gerarTexto?: (col: number, row: number) => string;
  /** Callback ao clicar num hexágono. */
  onClick?: (col: number, row: number) => void;
  /** Cor do hover (opcional). */
  hoverFill?: string;
  /** Classe extra no container. */
  className?: string;
}

export function MapaHexagonos({
  colunas = 8,
  linhas = 6,
  tamanho = 80,
  gap = 0,
  fill = '#ff0000',
  stroke = '#ffffff',
  strokeWidth = 1.5,
  textoCor = '#000000',
  gerarTexto = (col, row) => `${col},${row}`,
  onClick,
  hoverFill,
  className,
}: MapaHexagonosProps) {
  // ── Geometria do hexágono (pointy-top, baseado no path 150×130) ──
  const hexW = tamanho;
  const hexH = tamanho * (VIEW_H / VIEW_W); // 0.8667 × tamanho
  const colStep = hexW * 0.81 + gap;        // sobreposição de 25% + gap
  const rowStep = hexH + gap;               // linhas se tocam + gap
  const offsetColunaImpar = hexH / 2;       // deslocamento vertical das ímpares

  // Dimensões totais do mapa
  const larguraTotal = colStep * (colunas - 1) + hexW;
  const alturaTotal = rowStep * (linhas - 1) + hexH + offsetColunaImpar;

  // Gera a lista de hexágonos
  const hexagonos: { col: number; row: number; x: number; y: number }[] = [];
  for (let col = 0; col < colunas; col++) {
    for (let row = 0; row < linhas; row++) {
      const x = col * colStep;
      const y = row * rowStep + (col % 2 === 1 ? offsetColunaImpar : 0);
      hexagonos.push({ col, row, x, y });
    }
  }

  return (
    <div
      className={className}
      style={{
        position: 'relative',
        width: `${larguraTotal}px`,
        height: `${alturaTotal}px`,
        margin: '0 auto',
      }}
    >
      {hexagonos.map(({ col, row, x, y }) => {
        const corFundo = typeof fill === 'function' ? fill(col, row) : fill;
        const clicavel = Boolean(onClick);

        return (
          <div
            key={`${col}-${row}`}
            style={{
              position: 'absolute',
              left: `${x}px`,
              top: `${y}px`,
              cursor: clicavel ? 'pointer' : 'default',
              transition: 'transform 0.15s ease',
            }}
            onClick={clicavel ? () => onClick!(col, row) : undefined}
            onMouseEnter={
              hoverFill
                ? (e) => {
                    const svgPath = e.currentTarget.querySelector('path');
                    if (svgPath) svgPath.setAttribute('fill', hoverFill);
                  }
                : undefined
            }
            onMouseLeave={
              hoverFill
                ? (e) => {
                    const svgPath = e.currentTarget.querySelector('path');
                    if (svgPath) svgPath.setAttribute('fill', corFundo);
                  }
                : undefined
            }
          >
            <HexagonoArredondado
              tamanho={tamanho}
              texto={gerarTexto(col, row)}
              fill={corFundo}
              stroke={stroke}
              strokeWidth={strokeWidth}
              textoCor={textoCor}
            />
          </div>
        );
      })}
    </div>
  );
}

/* ============================================================
 * 3) APP — exemplo de uso
 * ============================================================ */

export function App() {
  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        backgroundColor: '#1e1e1e',
        overflow: 'auto',
      }}
    >
      <MapaHexagonos
        colunas={10}
        linhas={6}
        tamanho={90}
        gap={0}  // 2px de respiro entre eles
        fill={(col, row) =>
          (col + row) % 2 === 0 ? '#8b5cf6' : '#6366f1'
        }
        stroke="#1e1e1e"
        strokeWidth={0}
        textoCor="#ffffff"
        gerarTexto={(col, row) => `${col},${row}`}
        hoverFill="#a78bfa"
        onClick={(col, row) => alert(`Clicou em (${col}, ${row})`)}
      />
    </main>
  );
}

export default App;