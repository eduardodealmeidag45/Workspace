import React, { useMemo, useState } from 'react';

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
  fill?: string | ((col: number, row: number) => string);
  stroke?: string;
  strokeWidth?: number;
  textoCor?: string;
  gerarTexto?: (col: number, row: number) => string;
  onClick?: (col: number, row: number) => void;
  hoverFill?: string;
  className?: string;
}

export function MapaHexagonos({
  hexagonos,
  tamanho = 80,
  gap = 0,
  fill = '#ff0000',
  stroke = '#ffffff',
  strokeWidth = 1.5,
  textoCor = '#000000',
  gerarTexto = () => '',
  onClick,
  hoverFill,
  className,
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
      className={className}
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

          const corFundo =
            fillItem ?? (typeof fill === 'function' ? fill(col, row) : fill);
          const clicavel = Boolean(onClickItem ?? onClick);
          const textoFinal = texto ?? gerarTexto(col, row);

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
                transition: 'transform 0.15s ease',
              }}
              onClick={handleClick}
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
                texto={textoFinal}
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
 * 3) CONFIGURAÇÃO DE CORES E NOMES (ALTERE AQUI)
 * ============================================================ */

// 🎨 Cores base (o código hex que pinta o hexágono)
const CORES_BASE = {
  RED: '#ef4444',
  BLUE: '#3b82f6',
  PURPLE: '#a855f7',
  ORANGE: '#f97316',
  GREEN: '#22c55e',
  WHITE: '#ffffff',
  YELLOW: '#eab308',
} as const;

type CorNome = keyof typeof CORES_BASE;

// 📝 Nomes de exibição (o que aparece no painel lateral)
// Altere os valores abaixo para os nomes que você preferir. Ex: 'Vermelho', 'Vida', 'Dano', etc.
const NOMES_EXIBICAO: Record<CorNome, string> = {
  RED: 'Exercícios',
  BLUE: 'Copos',
  PURPLE: 'Socialização',
  ORANGE: 'Casa',
  GREEN: 'Alongamentos',
  WHITE: 'Estudos',
  YELLOW: 'Dinheiro',
};

// 🔢 Quantidade de cada cor
const DISTRIBUICAO: Record<CorNome, number> = {
  RED: 30,
  BLUE: 9,
  PURPLE: 10,
  ORANGE: 20,
  GREEN: 8,
  WHITE: 30,
  YELLOW: 145,
};

const HEX_VAZIO = '#1b1b1b';
const FUNDO = '#000000';
const TAMANHO_HEX = 60;

// Configuração da malha retangular para 252 (21 x 12)
const COLUNAS_MALHA = 21;
const LINHAS_MALHA = 12;

/* ============================================================
 * 4) APP COMPONENT
 * ============================================================ */

export default function App() {
  const hexW = TAMANHO_HEX;
  const hexH = TAMANHO_HEX * (VIEW_H / VIEW_W);
  const colStep = hexW * 0.81;
  const rowStep = hexH;

  const { hexagonos, gabarito } = useMemo(() => {
    const baralho: CorNome[] = [];
    (Object.keys(DISTRIBUICAO) as CorNome[]).forEach((cor) => {
      for (let i = 0; i < DISTRIBUICAO[cor]; i++) baralho.push(cor);
    });

    // Fisher-Yates shuffle
    for (let i = baralho.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [baralho[i], baralho[j]] = [baralho[j], baralho[i]];
    }

    const lista: HexagonoItem[] = [];
    const mapaCores: Record<string, string> = {};
    let idx = 0;

    for (let col = 0; col < COLUNAS_MALHA; col++) {
      for (let row = 0; row < LINHAS_MALHA; row++) {
        if (idx >= baralho.length) break;
        const key = `${col},${row}`;
        mapaCores[key] = CORES_BASE[baralho[idx]];
        lista.push({ col, row });
        idx++;
      }
    }
    return { hexagonos: lista, gabarito: mapaCores };
  }, []);

  const [coresReveladas, setCoresReveladas] = useState<Record<string, string>>({});

  const handleClick = (col: number, row: number) => {
    const key = `${col},${row}`;
    if (coresReveladas[key]) return;

    setCoresReveladas((prev) => ({
      ...prev,
      [key]: gabarito[key],
    }));
  };

  const estatisticas = useMemo(() => {
    const counts: Record<CorNome, number> = {
      RED: 0, BLUE: 0, PURPLE: 0, ORANGE: 0, GREEN: 0, WHITE: 0, YELLOW: 0
    };
    let total = 0;

    Object.values(coresReveladas).forEach((corHex) => {
      const nomeCor = (Object.keys(CORES_BASE) as CorNome[]).find(
        (k) => CORES_BASE[k] === corHex
      );
      if (nomeCor) {
        counts[nomeCor]++;
        total++;
      }
    });

    return { total, counts };
  }, [coresReveladas]);

  const larguraMalha = colStep * (COLUNAS_MALHA - 1) + hexW;
  const alturaMalha = rowStep * (LINHAS_MALHA - 1) + hexH + hexH / 2;

  return (
    <main
      style={{
        display: 'flex',
        width: '100vw',
        height: '100vh',
        backgroundColor: FUNDO,
        overflow: 'hidden',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      {/* PAINEL LATERAL */}
      <aside
        style={{
          width: '300px',
          height: '100%',
          backgroundColor: '#0a0a0a',
          borderRight: '1px solid #222',
          display: 'flex',
          flexDirection: 'column',
          padding: '32px 24px',
          boxSizing: 'border-box',
          zIndex: 10,
        }}
      >
        <h2 style={{ color: '#fff', margin: '0 0 16px 0', fontSize: '1.2rem', fontWeight: 600 }}>
          Estatísticas
        </h2>
        <div style={{ fontSize: '1.5rem', color: '#888', marginBottom: '32px' }}>
          <span style={{ color: '#fff', fontWeight: 'bold' }}>{estatisticas.total}</span> / 252
          <div style={{ fontSize: '0.8rem', marginTop: '4px', color: '#666' }}>Painéis revelados</div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {(Object.keys(DISTRIBUICAO) as CorNome[]).map((corKey) => {
            const revelados = estatisticas.counts[corKey];
            const totalCor = DISTRIBUICAO[corKey];
            const corHex = CORES_BASE[corKey];
            
            return (
              <div key={corKey} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div
                    style={{
                      width: '12px',
                      height: '12px',
                      borderRadius: '2px',
                      backgroundColor: corHex,
                      border: corKey === 'WHITE' ? '1px solid #444' : 'none',
                    }}
                  />
                  {/* 👇 AQUI É ONDE O NOME RENOMEADO É EXIBIDO */}
                  <span style={{ color: '#ccc', fontSize: '0.9rem', width: '80px' }}>
                    {NOMES_EXIBICAO[corKey]}
                  </span>
                </div>
                <span style={{ color: '#fff', fontSize: '0.9rem', fontWeight: 'bold' }}>
                  {revelados} <span style={{ color: '#555', fontSize: '0.8rem', fontWeight: 'normal' }}>/ {totalCor}</span>
                </span>
              </div>
            );
          })}
        </div>
      </aside>

      {/* ÁREA DO MAPA */}
      <div
        style={{
          flex: 1,
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `max(100%, calc((100vh) * 16 / 9))`,
            height: `max(100%, calc((100vw - 300px) * 9 / 16))`,
            position: 'absolute',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              transform: `scale(max(1, calc(100vw / ${larguraMalha})))`,
            }}
          >
            <MapaHexagonos
              hexagonos={hexagonos.map((h) => {
                const key = `${h.col},${h.row}`;
                const corFundo = coresReveladas[key] ?? HEX_VAZIO;
                return {
                  ...h,
                  fill: corFundo,
                };
              })}
              tamanho={TAMANHO_HEX}
              gap={0}
              stroke={HEX_VAZIO}
              strokeWidth={0}
              hoverFill="#2a2a2a"
              onClick={handleClick}
            />
          </div>
        </div>
      </div>
    </main>
  );
}