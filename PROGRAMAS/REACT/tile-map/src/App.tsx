import React, { useMemo, useState, useCallback, useEffect, useRef } from 'react';

/* ============================================================
- 1) HEXÁGONO (visual)
- ============================================================ */

interface HexagonoProps {
  tamanho?: number;
  texto?: string;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  textoCor?: string;
  className?: string;
  badge?: string;
  badgeCor?: string;
  piscando?: boolean;
  verificando?: boolean;
  alvoVerificacao?: boolean;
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
  badge,
  badgeCor,
  piscando = false,
  verificando = false,
  alvoVerificacao = false,
}: HexagonoProps) {
  const largura = tamanho;
  const altura = tamanho * (VIEW_H / VIEW_W);

  const strokeFinal = piscando
    ? '#ffffff'
    : verificando
    ? '#facc15'
    : alvoVerificacao
    ? '#38bdf8'
    : stroke;

  const strokeWidthFinal = piscando || verificando || alvoVerificacao ? 4 : strokeWidth;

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
        animation: piscando ? 'piscarBranco 0.12s infinite alternate' : undefined,
        transform: verificando ? 'scale(1.06)' : alvoVerificacao ? 'scale(1.03)' : undefined,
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
          fill={piscando ? '#ffffff' : fill}
          stroke={strokeFinal}
          strokeWidth={strokeWidthFinal}
          strokeLinejoin="round"
        />
      </svg>

      {texto && (
        <span
          style={{
            position: 'relative',
            zIndex: 1,
            color: piscando ? '#000000' : textoCor,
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

      {badge && (
        <span
          style={{
            position: 'absolute',
            top: '6%',
            right: '6%',
            zIndex: 2,
            background: badgeCor ?? '#000',
            color: '#fff',
            fontSize: `${Math.max(9, tamanho * 0.16)}px`,
            fontWeight: 'bold',
            minWidth: `${tamanho * 0.28}px`,
            height: `${tamanho * 0.28}px`,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1.5px solid #000',
            pointerEvents: 'none',
          }}
        >
          {badge}
        </span>
      )}
    </div>
  );
}

/* ============================================================
- 2) MAPA DE HEXÁGONOS
- ============================================================ */

export interface HexagonoItem {
  col: number;
  row: number;
  texto?: string;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  textoCor?: string;
  badge?: string;
  badgeCor?: string;
  piscando?: boolean;
  verificando?: boolean;
  alvoVerificacao?: boolean;
  onClick?: () => void;
  clicavel?: boolean;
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
      {hexagonos.map((h) => {
        const {
          col,
          row,
          texto,
          fill: fillItem,
          stroke: strokeItem,
          strokeWidth: strokeWidthItem,
          textoCor: textoCorItem,
          badge,
          badgeCor,
          piscando,
          verificando,
          alvoVerificacao,
          clicavel,
        } = h;
        const x = (col - minCol) * colStep;
        const y = (row - minRow) * rowStep + (col % 2 === 1 ? offsetColunaImpar : 0);

        const corFundo = fillItem ?? (typeof fill === 'function' ? fill(col, row) : fill);
        const podeClicar = clicavel ?? Boolean(onClick);
        const textoFinal = texto ?? gerarTexto(col, row);

        const handleClick = podeClicar
          ? () => {
              if (h.onClick) h.onClick();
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
              cursor: podeClicar ? 'pointer' : 'default',
              transition: 'transform 0.15s ease',
              zIndex: piscando ? 6 : verificando ? 5 : alvoVerificacao ? 4 : 1,
            }}
            onClick={handleClick}
            onMouseEnter={
              hoverFill && podeClicar && !piscando
                ? (e) => {
                    const svgPath = e.currentTarget.querySelector('path');
                    if (svgPath) svgPath.setAttribute('fill', hoverFill);
                  }
                : undefined
            }
            onMouseLeave={
              hoverFill && !piscando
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
              stroke={strokeItem ?? stroke}
              strokeWidth={strokeWidthItem ?? strokeWidth}
              textoCor={textoCorItem ?? textoCor}
              badge={badge}
              badgeCor={badgeCor}
              piscando={piscando}
              verificando={verificando}
              alvoVerificacao={alvoVerificacao}
            />
          </div>
        );
      })}
    </div>
  );
}

/* ============================================================
- 3) REGRAS DO JOGO
- ============================================================ */

const CORES_P1 = {
  BLUE: '#00aeff',
  PURPLE: '#9633ff',
  RED: '#ff4444',
  ORANGE: '#ff9626',
  YELLOW: '#fff28b',
  GREEN: '#1cff6f',
} as const;

const CORES_P2 = {
  BLUE: '#002999',
  PURPLE: '#3c006d',
  RED: '#640000',
  ORANGE: '#ad3100',
  YELLOW: '#fffb00',
  GREEN: '#004e1d',
} as const;

type CorNome = keyof typeof CORES_P1;
const CORES_LISTA: CorNome[] = ['BLUE', 'PURPLE', 'RED', 'ORANGE', 'YELLOW', 'GREEN'];

const NOMES_COR: Record<CorNome, string> = {
  BLUE: 'Azul',
  PURPLE: 'Roxo',
  RED: 'Vermelho',
  ORANGE: 'Laranja',
  YELLOW: 'Amarelo',
  GREEN: 'Verde',
};

// roda: AZUL > ROXO > VERMELHO > LARANJA > AMARELO > VERDE > AZUL
const VENCE: Record<CorNome, CorNome> = {
  BLUE: 'PURPLE',
  PURPLE: 'RED',
  RED: 'ORANGE',
  ORANGE: 'YELLOW',
  YELLOW: 'GREEN',
  GREEN: 'BLUE',
};

const COLUNAS = 21;
const LINHAS = 12;

type Dono = 1 | 2 | null;

interface Celula {
  col: number;
  row: number;
  dono: Dono;
  poder: number;
  cor: CorNome | null;
}

type Estado = Record<string, Celula>;

const keyOf = (col: number, row: number) => `${col},${row}`;

function criarCelulas(): Estado {
  const e: Estado = {};
  for (let col = 0; col < COLUNAS; col++) {
    for (let row = 0; row < LINHAS; row++) {
      e[keyOf(col, row)] = { col, row, dono: null, poder: 0, cor: null };
    }
  }
  return e;
}

function vizinhosSentidoHorario(col: number, row: number): Array<[number, number]> {
  const impar = col % 2 === 1;
  const base: Array<[number, number]> = impar
    ? [
        [0, -1],
        [1, 0],
        [1, 1],
        [0, 1],
        [-1, 1],
        [-1, 0],
      ]
    : [
        [0, -1],
        [1, -1],
        [1, 0],
        [0, 1],
        [-1, 0],
        [-1, -1],
      ];

  return base
    .map(([dc, dr]) => [col + dc, row + dr] as [number, number])
    .filter(([c, r]) => c >= 0 && c < COLUNAS && r >= 0 && r < LINHAS);
}

function temVizinhoDono(estado: Estado, col: number, row: number, dono: Dono): boolean {
  if (dono === null) return false;
  return vizinhosSentidoHorario(col, row).some(([c, r]) => estado[keyOf(c, r)]?.dono === dono);
}

function colunaInicial(dono: Dono): number {
  if (dono === 1) return 0;
  if (dono === 2) return COLUNAS - 1;
  return -1;
}

function podeAcao(estado: Estado, col: number, row: number, dono: Dono): boolean {
  const cel = estado[keyOf(col, row)];
  if (!cel) return false;
  if (dono === null) return false;
  if (cel.dono === dono) return true;
  if (cel.dono !== null) return false;
  if (col === colunaInicial(dono)) return true;
  return temVizinhoDono(estado, col, row, dono);
}

function calcularChanceVitoriaA(a: Celula, b: Celula): number {
  const pA = Math.max(1, a.poder);
  const pB = Math.max(1, b.poder);

  let chanceA = 0.5 + ((pA - pB) / (pA + pB)) * 0.75;

  if (a.cor && b.cor) {
    if (VENCE[a.cor] === b.cor) {
      chanceA += 0.1;
    } else if (VENCE[b.cor] === a.cor) {
      chanceA -= 0.1;
    }
  }

  return Math.max(0.05, Math.min(0.95, chanceA));
}

/* ============================================================
- 4) APP / JOGO
- ============================================================ */

type Modo = 'IA' | 'VS';
type Fase = 'config' | 'selecao' | 'verificacao' | 'eliminacao' | 'fim';

interface FimInfo {
  vencedor: 1 | 2;
}

function useTamanhoHex(): number {
  const calcular = () => {
    if (typeof window === 'undefined') return 60;
    const larguraDisp = window.innerWidth - 300 - 40;
    const alturaDisp = window.innerHeight - 40;
    const porLargura = larguraDisp / (0.81 * (COLUNAS - 1) + 1);
    const porAltura = alturaDisp / ((VIEW_H / VIEW_W) * (LINHAS + 0.5));
    return Math.max(30, Math.min(80, Math.floor(Math.min(porLargura, porAltura))));
  };
  const [t, setT] = useState<number>(calcular);
  useEffect(() => {
    const onResize = () => setT(calcular());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return t;
}

export default function App() {
  const [modo, setModo] = useState<Modo>('IA');
  const [fase, setFase] = useState<Fase>('config');
  const [estado, setEstado] = useState<Estado>(() => criarCelulas());
  const [turno, setTurno] = useState<1 | 2>(1);
  const [swapUsadoNoTurno, setSwapUsadoNoTurno] = useState(false);
  const [modoSwap, setModoSwap] = useState(false);
  const [swapOrigem, setSwapOrigem] = useState<string | null>(null);
  const [fim, setFim] = useState<FimInfo | null>(null);
  const [log, setLog] = useState<string[]>([]);
  const [iaPensando, setIaPensando] = useState(false);

  const [painelVerificando, setPainelVerificando] = useState<string | null>(null);
  const [alvosVerificacao, setAlvosVerificacao] = useState<Set<string>>(new Set());
  const [eliminadosPiscando, setEliminadosPiscando] = useState<Set<string>>(new Set());
  const [pontosVantagem, setPontosVantagem] = useState<{ 1: number; 2: number }>({ 1: 0, 2: 0 });

  const tamanhoHex = useTamanhoHex();
  const estadoRef = useRef(estado);
  estadoRef.current = estado;
  const timerRef = useRef<number | null>(null);

  const limparTimers = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => () => limparTimers(), [limparTimers]);

  const reset = useCallback(
    (novoModo?: Modo) => {
      limparTimers();
      const novo = criarCelulas();
      estadoRef.current = novo;
      setEstado(novo);
      setTurno(1);
      setSwapUsadoNoTurno(false);
      setModoSwap(false);
      setSwapOrigem(null);
      setFim(null);
      setLog([]);
      setIaPensando(false);
      setPainelVerificando(null);
      setAlvosVerificacao(new Set());
      setEliminadosPiscando(new Set());
      setPontosVantagem({ 1: 0, 2: 0 });
      if (novoModo) setModo(novoModo);
      setFase('selecao');
    },
    [limparTimers]
  );

  const adicionarLog = useCallback((msg: string) => {
    setLog((l) => [msg, ...l].slice(0, 40));
  }, []);

  const verificarVitoria = useCallback((e: Estado): 1 | 2 | null => {
    let p1 = false;
    let p2 = false;
    Object.values(e).forEach((cel) => {
      if (!cel.dono) return;
      if (cel.dono === 1 && cel.col === COLUNAS - 1) p1 = true;
      if (cel.dono === 2 && cel.col === 0) p2 = true;
    });
    if (p1 && p2) return 1;
    if (p1) return 1;
    if (p2) return 2;
    return null;
  }, []);

  /**
   * Finaliza a resolução de uma jogada.
   * Quando `passarTurnoApos` é true, encerra o turno do jogador e passa para o próximo.
   * Quando é false (ex: troca bônus), mantém o mesmo jogador na fase de seleção com sua ação normal intacta.
   */
  const finalizarResolucao = useCallback(
    (estadoFinal: Estado, proximoTurno: 1 | 2, passarTurnoApos: boolean) => {
      estadoRef.current = estadoFinal;
      setEstado(estadoFinal);
      setPainelVerificando(null);
      setAlvosVerificacao(new Set());
      setEliminadosPiscando(new Set());

      const v = verificarVitoria(estadoFinal);
      if (v) {
        setFim({ vencedor: v });
        setFase('fim');
        return;
      }

      setModoSwap(false);
      setSwapOrigem(null);

      if (passarTurnoApos) {
        setSwapUsadoNoTurno(false);
        setTurno(proximoTurno);
      }

      setFase('selecao');
    },
    [verificarVitoria]
  );

  const iniciarVerificacaoSequencial = useCallback(
    (estadoAtual: Estado, proximoTurno: 1 | 2, passarTurnoApos: boolean) => {
      limparTimers();

      const paineisOcupados = Object.values(estadoAtual)
        .filter((c) => c.dono !== null && c.cor !== null)
        .sort((a, b) => (a.col !== b.col ? a.col - b.col : a.row - b.row));

      if (paineisOcupados.length === 0) {
        finalizarResolucao(estadoAtual, proximoTurno, passarTurnoApos);
        return;
      }

      const paresDisputados = new Set<string>();
      const perdedoresAcumulados = new Set<string>();
      const ganhosVantagem = { 1: 0, 2: 0 };
      const logsCombate: string[] = [];

      let idx = 0;

      const passoVerificacao = () => {
        if (idx >= paineisOcupados.length) {
          setPainelVerificando(null);
          setAlvosVerificacao(new Set());

          logsCombate.forEach((msg) => adicionarLog(msg));
          if (ganhosVantagem[1] > 0 || ganhosVantagem[2] > 0) {
            setPontosVantagem((prev) => ({
              1: prev[1] + ganhosVantagem[1],
              2: prev[2] + ganhosVantagem[2],
            }));
          }

          if (perdedoresAcumulados.size > 0) {
            setFase('eliminacao');
            setEliminadosPiscando(new Set(perdedoresAcumulados));

            timerRef.current = window.setTimeout(() => {
              const estadoLimpo: Estado = { ...estadoRef.current };
              perdedoresAcumulados.forEach((k) => {
                const cel = estadoLimpo[k];
                if (cel) {
                  estadoLimpo[k] = { ...cel, dono: null, poder: 0, cor: null };
                }
              });
              finalizarResolucao(estadoLimpo, proximoTurno, passarTurnoApos);
            }, 500);
          } else {
            finalizarResolucao(estadoRef.current, proximoTurno, passarTurnoApos);
          }
          return;
        }

        const celA = estadoRef.current[keyOf(paineisOcupados[idx].col, paineisOcupados[idx].row)];
        idx += 1;

        if (!celA || !celA.dono || !celA.cor) {
          passoVerificacao();
          return;
        }

        const kA = keyOf(celA.col, celA.row);
        const vizinhosHorarios = vizinhosSentidoHorario(celA.col, celA.row);
        const inimigosAdjacentesKeys = new Set<string>();

        vizinhosHorarios.forEach(([vc, vr]) => {
          const kB = keyOf(vc, vr);
          const celB = estadoRef.current[kB];
          if (!celB || !celB.dono || !celB.cor) return;
          if (celB.dono === celA.dono) return;

          inimigosAdjacentesKeys.add(kB);

          const parId = kA < kB ? `${kA}|${kB}` : `${kB}|${kA}`;
          if (!paresDisputados.has(parId)) {
            paresDisputados.add(parId);
            const chanceA = calcularChanceVitoriaA(celA, celB);
            const aVenceu = Math.random() < chanceA;

            const vencedor = aVenceu ? celA : celB;
            const perdedor = aVenceu ? celB : celA;
            const kPerdedor = aVenceu ? kB : kA;

            perdedoresAcumulados.add(kPerdedor);

            if (vencedor.poder < perdedor.poder && vencedor.dono) {
              ganhosVantagem[vencedor.dono] += 1;
              logsCombate.push(
                `★ P${vencedor.dono} (${vencedor.poder}) venceu P${perdedor.dono} (${perdedor.poder})! +1 Vantagem`
              );
            } else {
              logsCombate.push(
                `⚔️ P${vencedor.dono} eliminou (${perdedor.col + 1},${perdedor.row + 1})`
              );
            }
          }
        });

        setFase('verificacao');
        setPainelVerificando(kA);
        setAlvosVerificacao(inimigosAdjacentesKeys);

        timerRef.current = window.setTimeout(passoVerificacao, 30);
      };

      passoVerificacao();
    },
    [limparTimers, finalizarResolucao, adicionarLog]
  );

  /* ---------- Ação principal do turno (reivindicar ou fortalecer) ---------- */
  const aplicarClique = useCallback(
    (col: number, row: number, dono: 1 | 2): boolean => {
      const prev = estadoRef.current;
      const cel = prev[keyOf(col, row)];
      if (!cel) return false;
      if (!podeAcao(prev, col, row, dono)) return false;

      const corNova: CorNome =
        cel.dono === dono && cel.cor
          ? cel.cor
          : CORES_LISTA[Math.floor(Math.random() * CORES_LISTA.length)];

      const novo: Estado = { ...prev };
      novo[keyOf(col, row)] = {
        ...cel,
        dono,
        poder: cel.poder + 1,
        cor: corNova,
      };

      estadoRef.current = novo;
      setEstado(novo);
      adicionarLog(`P${dono} jogou em (${col + 1},${row + 1})`);

      const proximoTurno = dono === 1 ? 2 : 1;
      iniciarVerificacaoSequencial(novo, proximoTurno, true);
      return true;
    },
    [adicionarLog, iniciarVerificacaoSequencial]
  );

  /* ---------- Ação bônus do turno (trocar dois painéis seus adjacentes) ---------- */
  const aplicarSwap = useCallback(
    (k1: string, k2: string, dono: 1 | 2): boolean => {
      const prev = estadoRef.current;
      const a = prev[k1];
      const b = prev[k2];
      if (!a || !b) return false;
      if (a.dono !== dono || b.dono !== dono) return false;
      if (!vizinhosSentidoHorario(a.col, a.row).some(([c, r]) => keyOf(c, r) === k2)) return false;

      const novo: Estado = { ...prev };
      novo[k1] = { ...a, poder: b.poder, cor: b.cor };
      novo[k2] = { ...b, poder: a.poder, cor: a.cor };

      estadoRef.current = novo;
      setEstado(novo);
      setSwapUsadoNoTurno(true);
      setModoSwap(false);
      setSwapOrigem(null);
      adicionarLog(`✦ P${dono} usou bônus de troca`);

      const proximoTurno = dono === 1 ? 2 : 1;
      // passarTurnoApos = false: troca é bônus, não consome a ação normal do turno
      iniciarVerificacaoSequencial(novo, proximoTurno, false);
      return true;
    },
    [adicionarLog, iniciarVerificacaoSequencial]
  );

  const handleCellClick = useCallback(
    (col: number, row: number) => {
      if (fase !== 'selecao' || fim) return;
      if (iaPensando) return;

      const dono = turno;

      if (modoSwap && !swapUsadoNoTurno) {
        const k = keyOf(col, row);
        const cel = estadoRef.current[k];
        if (!cel || cel.dono !== dono) return;
        if (!swapOrigem) {
          setSwapOrigem(k);
          return;
        }
        if (swapOrigem === k) {
          setSwapOrigem(null);
          return;
        }
        if (!aplicarSwap(swapOrigem, k, dono)) {
          setSwapOrigem(k);
        }
        return;
      }

      aplicarClique(col, row, dono);
    },
    [fase, fim, iaPensando, turno, modoSwap, swapUsadoNoTurno, swapOrigem, aplicarSwap, aplicarClique]
  );

  const iaJogar = useCallback(() => {
    const e = estadoRef.current;
    const dono: 1 | 2 = 2;

    const acoes: Array<{ col: number; row: number; score: number }> = [];
    Object.values(e).forEach((cel) => {
      if (!podeAcao(e, cel.col, cel.row, dono)) return;
      let score = 0;
      if (cel.dono !== dono) score += 100 + (COLUNAS - cel.col) * 2;
      else {
        const temInimigo = vizinhosSentidoHorario(cel.col, cel.row).some(
          ([c, r]) => e[keyOf(c, r)]?.dono === 1
        );
        score += temInimigo ? 60 : 10;
      }
      if (cel.cor) {
        const corCel: CorNome = cel.cor;
        vizinhosSentidoHorario(cel.col, cel.row).forEach(([c, r]) => {
          const viz = e[keyOf(c, r)];
          if (viz?.dono === 1 && viz.cor && VENCE[corCel] === viz.cor) score += 25;
        });
      }
      score += Math.random() * 5;
      acoes.push({ col: cel.col, row: cel.row, score });
    });

    if (acoes.length === 0) {
      setSwapUsadoNoTurno(false);
      setTurno(1);
      return;
    }
    acoes.sort((a, b) => b.score - a.score);
    const escolha = acoes[0];
    aplicarClique(escolha.col, escolha.row, dono);
  }, [aplicarClique]);

  useEffect(() => {
    if (fase !== 'selecao' || fim) return;
    if (modo === 'IA' && turno === 2) {
      setIaPensando(true);
      const t = setTimeout(() => {
        iaJogar();
        setIaPensando(false);
      }, 450);
      return () => clearTimeout(t);
    }
  }, [fase, fim, modo, turno, iaJogar]);

  const resumo = useMemo(() => {
    let p1 = 0;
    let p2 = 0;
    let forca1 = 0;
    let forca2 = 0;
    Object.values(estado).forEach((c) => {
      if (c.dono === 1) {
        p1++;
        forca1 += c.poder;
      } else if (c.dono === 2) {
        p2++;
        forca2 += c.poder;
      }
    });
    return { p1, p2, forca1, forca2 };
  }, [estado]);

  const hexItems: HexagonoItem[] = useMemo(() => {
    const items: HexagonoItem[] = [];
    Object.values(estado).forEach((cel) => {
      const k = keyOf(cel.col, cel.row);
      const selecionadoSwap = swapOrigem === k;
      const piscando = eliminadosPiscando.has(k);
      const verificando = painelVerificando === k;
      const alvoVerificacao = alvosVerificacao.has(k);

      const acaoValida =
        fase === 'selecao' &&
        !fim &&
        !iaPensando &&
        !(modo === 'IA' && turno === 2) &&
        (modoSwap
          ? cel.dono === turno && !swapUsadoNoTurno
          : podeAcao(estado, cel.col, cel.row, turno));

      let fill = '#1b1b1b';
      let textoCor = '#fff';
      let stroke = '#000';
      let strokeWidth = 1;

      if (cel.dono === 1) {
        fill = cel.cor ? CORES_P1[cel.cor] : '#bae6fd';
        textoCor = '#090d16';
        stroke = '#ffffff';
        strokeWidth = 1.5;
      } else if (cel.dono === 2) {
        fill = cel.cor ? CORES_P2[cel.cor] : '#991b1b';
        textoCor = '#ffffff';
        stroke = '#000000';
        strokeWidth = 2;
      } else if (cel.col === 0 || cel.col === COLUNAS - 1) {
        fill = cel.col === 0 ? '#16222e' : '#2e1a1a';
      }

      items.push({
        col: cel.col,
        row: cel.row,
        fill,
        stroke,
        strokeWidth,
        textoCor,
        texto: cel.dono ? String(cel.poder) : '',
        badge: selecionadoSwap ? 'S' : cel.dono ? (cel.dono === 1 ? '1' : '2') : undefined,
        badgeCor: cel.dono === 1 ? '#0284c7' : '#7f1d1d',
        piscando,
        verificando,
        alvoVerificacao,
        clicavel: Boolean(acaoValida),
        onClick: acaoValida ? () => handleCellClick(cel.col, cel.row) : undefined,
      });
    });
    return items;
  }, [
    estado,
    turno,
    fase,
    fim,
    iaPensando,
    modo,
    modoSwap,
    swapUsadoNoTurno,
    swapOrigem,
    eliminadosPiscando,
    painelVerificando,
    alvosVerificacao,
    handleCellClick,
  ]);

  if (fase === 'config') {
    return (
      <main
        style={{
          width: '100vw',
          height: '100vh',
          background: '#000',
          color: '#fff',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '24px',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        <h1 style={{ fontSize: '2rem' }}>Hexágonos de Batalha</h1>
        <p style={{ color: '#888', maxWidth: 520, textAlign: 'center', lineHeight: 1.5 }}>
          Você começa na borda <strong>esquerda</strong> (cores claras); o inimigo na{' '}
          <strong>direita</strong> (cores escuras). Trocar dois painéis adjacentes é uma{' '}
          <strong>ação bônus</strong> por turno e não gasta sua ação normal.
        </p>
        <div style={{ display: 'flex', gap: '16px' }}>
          <button style={btnPrimario} onClick={() => reset('IA')}>
            Contra IA
          </button>
          <button style={btnSecundario} onClick={() => reset('VS')}>
            VS (2 jogadores)
          </button>
        </div>
      </main>
    );
  }

  const faseLabel =
    fase === 'verificacao'
      ? 'Verificação (0.03s/painel)'
      : fase === 'eliminacao'
      ? 'Eliminação (0.5s)'
      : 'Seleção';

  const turnoTexto =
    fase === 'verificacao'
      ? 'Verificando adjacências...'
      : fase === 'eliminacao'
      ? 'Eliminando painéis...'
      : modo === 'IA'
      ? turno === 1
        ? swapUsadoNoTurno
          ? 'Sua vez (Bônus usado — faça sua jogada)'
          : 'Sua vez (Bônus disponível + Jogada)'
        : iaPensando
        ? 'IA pensando...'
        : 'IA...'
      : turno === 1
      ? 'Vez do Jogador 1 (Claro)'
      : 'Vez do Jogador 2 (Escuro)';

  return (
    <main
      style={{
        display: 'flex',
        width: '100vw',
        height: '100vh',
        backgroundColor: '#000',
        overflow: 'hidden',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        color: '#fff',
      }}
    >
      <style>{`
        @keyframes piscarBranco {
          0% { opacity: 1; transform: scale(1.06); }
          100% { opacity: 0.25; transform: scale(0.96); }
        }
      `}</style>

      {/* PAINEL LATERAL */}
      <aside
        style={{
          width: '300px',
          height: '100%',
          backgroundColor: '#0a0a0a',
          borderRight: '1px solid #222',
          display: 'flex',
          flexDirection: 'column',
          padding: '24px 20px',
          boxSizing: 'border-box',
          zIndex: 10,
          overflowY: 'auto',
          flexShrink: 0,
        }}
      >
        <h2 style={{ margin: '0 0 8px 0', fontSize: '1.1rem', fontWeight: 600 }}>Hex Batalha</h2>
        <div style={{ fontSize: '0.85rem', color: '#888', marginBottom: 16 }}>
          Fase:{' '}
          <strong style={{ color: fase !== 'selecao' ? '#facc15' : '#fff' }}>{faseLabel}</strong>
        </div>

        <div
          style={{
            background: fase !== 'selecao' ? '#422006' : turno === 1 ? '#1e293b' : '#3b1e1e',
            border: '1px solid #333',
            borderRadius: 8,
            padding: '10px 12px',
            marginBottom: 16,
            fontSize: '0.9rem',
            fontWeight: 'bold',
          }}
        >
          {fim ? `Fim — P${fim.vencedor} venceu!` : turnoTexto}
        </div>

        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          <div style={{ flex: 1, background: '#111', borderRadius: 8, padding: 10 }}>
            <div style={{ color: '#7dd3fc', fontSize: '0.75rem', marginBottom: 4 }}>
              JOGADOR 1 (CLARO)
            </div>
            <div style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>{resumo.p1} painéis</div>
            <div style={{ fontSize: '0.75rem', color: '#888' }}>poder {resumo.forca1}</div>
            <div style={{ fontSize: '0.75rem', color: '#facc15', marginTop: 4, fontWeight: 600 }}>
              ★ Vantagem: {pontosVantagem[1]}
            </div>
          </div>

          <div style={{ flex: 1, background: '#111', borderRadius: 8, padding: 10 }}>
            <div style={{ color: '#fca5a5', fontSize: '0.75rem', marginBottom: 4 }}>
              {modo === 'IA' ? 'IA (ESCURO)' : 'JOGADOR 2 (ESCURO)'}
            </div>
            <div style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>{resumo.p2} painéis</div>
            <div style={{ fontSize: '0.75rem', color: '#888' }}>poder {resumo.forca2}</div>
            <div style={{ fontSize: '0.75rem', color: '#facc15', marginTop: 4, fontWeight: 600 }}>
              ★ Vantagem: {pontosVantagem[2]}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          <button
            disabled={
              fase !== 'selecao' ||
              swapUsadoNoTurno ||
              Boolean(fim) ||
              (modo === 'IA' && turno === 2)
            }
            onClick={() => {
              setModoSwap((v) => !v);
              setSwapOrigem(null);
            }}
            style={{
              ...btnSecundario,
              flex: 1,
              opacity: fase !== 'selecao' || swapUsadoNoTurno || fim ? 0.4 : 1,
              background: modoSwap ? '#334155' : 'transparent',
            }}
          >
            {modoSwap ? 'Cancelar troca' : swapUsadoNoTurno ? 'Bônus usado' : 'Bônus: Trocar (1x)'}
          </button>
          <button
            onClick={() => {
              limparTimers();
              setFase('config');
            }}
            style={{ ...btnSecundario, padding: '8px 12px' }}
          >
            Sair
          </button>
        </div>

        <div style={{ fontSize: '0.75rem', color: '#888', marginBottom: 8 }}>
          Cores (Claro P1 / Escuro P2)
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 16 }}>
          {CORES_LISTA.map((c) => (
            <div key={c} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div
                title="Jogador 1"
                style={{ width: 12, height: 12, background: CORES_P1[c], borderRadius: 2 }}
              />
              <div
                title="Jogador 2"
                style={{ width: 12, height: 12, background: CORES_P2[c], borderRadius: 2 }}
              />
              <span style={{ fontSize: '0.8rem', color: '#ccc', width: 65 }}>{NOMES_COR[c]}</span>
              <span style={{ fontSize: '0.75rem', color: '#666' }}>
                +20% vs {NOMES_COR[VENCE[c]]}
              </span>
            </div>
          ))}
        </div>

        <div style={{ fontSize: '0.7rem', color: '#666', lineHeight: 1.4 }}>
          Trocar é bônus (1x por turno) e não gasta sua ação. Qualquer cor elimina qualquer cor
          inimiga adjacente.
        </div>

        <div style={{ marginTop: 16, fontSize: '0.7rem', color: '#555' }}>
          <div style={{ marginBottom: 6, color: '#777', fontWeight: 'bold' }}>Log de Batalha</div>
          {log.slice(0, 10).map((l, i) => (
            <div key={i} style={{ marginBottom: 3, color: l.startsWith('★') ? '#facc15' : '#666' }}>
              {l}
            </div>
          ))}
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
        <MapaHexagonos
          hexagonos={hexItems}
          tamanho={tamanhoHex}
          gap={0}
          stroke="#000"
          strokeWidth={1}
          hoverFill="#2a2a2a"
        />

        {fim && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(0,0,0,0.75)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 20,
              zIndex: 50,
            }}
          >
            <h2 style={{ fontSize: '2rem', margin: 0 }}>
              {modo === 'IA'
                ? fim.vencedor === 1
                  ? 'Você venceu!'
                  : 'A IA venceu!'
                : `Jogador ${fim.vencedor} venceu!`}
            </h2>
            <div style={{ color: '#facc15', fontSize: '1.1rem' }}>
              Pontos de Vantagem — P1: {pontosVantagem[1]} | P2: {pontosVantagem[2]}
            </div>
            <button style={btnPrimario} onClick={() => reset(modo)}>
              Jogar de novo
            </button>
            <button style={btnSecundario} onClick={() => setFase('config')}>
              Trocar modo
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

/* ============================================================
- 5) CONSTANTES DE ESTILO
- ============================================================ */

const btnPrimario: React.CSSProperties = {
  padding: '12px 24px',
  background: '#3b82f6',
  color: '#fff',
  border: 'none',
  borderRadius: 8,
  fontSize: '1rem',
  fontWeight: 600,
  cursor: 'pointer',
};

const btnSecundario: React.CSSProperties = {
  padding: '10px 16px',
  background: 'transparent',
  color: '#fff',
  border: '1px solid #444',
  borderRadius: 8,
  fontSize: '0.85rem',
  cursor: 'pointer',
};