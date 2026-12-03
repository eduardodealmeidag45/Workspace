import { useMemo, useState } from 'react';

interface SkillNode {
  id: number;
  col: number;
  row: number;
  x: number;
  y: number;
  parents: number[];
  children: number[];
}

interface ActiveNodeInfo {
  fromParentId: number | null;
  activatedAt: number;
}

const TOTAL_NODES = 200;
const ROWS = 6;

const COL_SPACING = 110;
const ROW_SPACING = 120;
const PAD_X = 90;
const PAD_Y = 70;

function generateSkillTree(totalNodes: number, rows: number): SkillNode[] {
  const nodes: SkillNode[] = [];
  const cols = Math.ceil(totalNodes / (rows * 0.92));

  let seed = 20261203;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  const slots: { col: number; row: number }[] = [
    { col: 0, row: 2 },
    { col: 0, row: 3 },
  ];

  for (let c = 0; c < cols && slots.length < totalNodes; c++) {
    for (let r = 0; r < rows && slots.length < totalNodes; r++) {
      if (c === 0 && (r === 2 || r === 3)) continue;

      const remainingSlots = (cols - c) * rows - r;
      const neededNodes = totalNodes - slots.length;

      if (rand() < 0.88 || neededNodes >= remainingSlots) {
        slots.push({ col: c, row: r });
      }
    }
  }

  let extraCol = cols;
  while (slots.length < totalNodes) {
    for (let r = 0; r < rows && slots.length < totalNodes; r++) {
      slots.push({ col: extraCol, row: r });
    }
    extraCol++;
  }

  for (let i = 0; i < totalNodes; i++) {
    const { col, row } = slots[i];
    nodes.push({
      id: i,
      col,
      row,
      x: PAD_X + col * COL_SPACING,
      y: PAD_Y + row * ROW_SPACING,
      parents: [],
      children: [],
    });
  }

  const nodesByCol: Record<number, SkillNode[]> = {};
  for (const node of nodes) {
    if (!nodesByCol[node.col]) {
      nodesByCol[node.col] = [];
    }
    nodesByCol[node.col].push(node);
  }

  for (const node of nodes) {
    if (node.col === 0) continue;

    const prevColNodes = nodesByCol[node.col - 1] || [];
    if (prevColNodes.length === 0) continue;

    const sortedCandidates = [...prevColNodes].sort(
      (a, b) => Math.abs(a.row - node.row) - Math.abs(b.row - node.row)
    );

    const primaryParent = sortedCandidates[0];
    node.parents.push(primaryParent.id);
    primaryParent.children.push(node.id);

    if (sortedCandidates.length > 1 && rand() < 0.28) {
      const secondaryParent = sortedCandidates[1];
      if (Math.abs(secondaryParent.row - node.row) <= 2) {
        node.parents.push(secondaryParent.id);
        secondaryParent.children.push(node.id);
      }
    }
  }

  for (const node of nodes) {
    if (node.col > 0 && node.parents.length === 0) {
      const prevColNodes = nodesByCol[node.col - 1] || [];
      if (prevColNodes.length > 0) {
        const fallback = prevColNodes[Math.floor(rand() * prevColNodes.length)];
        node.parents.push(fallback.id);
        fallback.children.push(node.id);
      }
    }
  }

  return nodes;
}

function buildOrthogonalPath(parent: SkillNode, child: SkillNode): string {
  const startX = parent.x + 14;
  const startY = parent.y;
  const endX = child.x - 14;
  const endY = child.y;

  const midX = startX + (endX - startX) * 0.5;

  if (Math.abs(startY - endY) < 1) {
    return `M ${startX} ${startY} L ${endX} ${endY}`;
  }

  const radius = Math.min(10, Math.abs(endY - startY) / 2, Math.abs(midX - startX));
  const dirY = endY > startY ? 1 : -1;

  return [
    `M ${startX} ${startY}`,
    `L ${midX - radius} ${startY}`,
    `Q ${midX} ${startY}, ${midX} ${startY + radius * dirY}`,
    `L ${midX} ${endY - radius * dirY}`,
    `Q ${midX} ${endY}, ${midX + radius} ${endY}`,
    `L ${endX} ${endY}`,
  ].join(' ');
}

export function App() {
  const nodes = useMemo(() => generateSkillTree(TOTAL_NODES, ROWS), []);

  const nodeMap = useMemo(() => {
    const map: Record<number, SkillNode> = {};
    for (const n of nodes) {
      map[n.id] = n;
    }
    return map;
  }, [nodes]);

  const [activeNodes, setActiveNodes] = useState(
    (): Record<number, ActiveNodeInfo> => ({
      0: { fromParentId: null, activatedAt: Date.now() },
      1: { fromParentId: null, activatedAt: Date.now() },
    })
  );

  const maxCol = useMemo(() => Math.max(...nodes.map((n) => n.col)), [nodes]);
  const canvasWidth = PAD_X * 2 + maxCol * COL_SPACING + 80;
  const canvasHeight = PAD_Y * 2 + (ROWS - 1) * ROW_SPACING + 60;

  const isNodeAvailable = (node: SkillNode): boolean => {
    if (node.col === 0 || node.parents.length === 0) return true;
    return node.parents.some((parentId) => Boolean(activeNodes[parentId]));
  };

  const handleNodeClick = (node: SkillNode) => {
    setActiveNodes((prev: Record<number, ActiveNodeInfo>) => {
      const next: Record<number, ActiveNodeInfo> = { ...prev };

      if (next[node.id]) {
        delete next[node.id];

        let changed = true;
        while (changed) {
          changed = false;
          for (const candidate of nodes) {
            if (next[candidate.id] && candidate.parents.length > 0) {
              const hasActiveParent = candidate.parents.some((pId) => Boolean(next[pId]));
              if (!hasActiveParent) {
                delete next[candidate.id];
                changed = true;
              }
            }
          }
        }
        return next;
      }

      const activeParent = node.parents.find((pId) => Boolean(next[pId]));
      const canUnlock =
        node.col === 0 || node.parents.length === 0 || activeParent !== undefined;

      if (!canUnlock) return prev;

      next[node.id] = {
        fromParentId: activeParent !== undefined ? activeParent : null,
        activatedAt: Date.now(),
      };

      return next;
    });
  };

  const edges = useMemo(() => {
    const list: { key: string; from: SkillNode; to: SkillNode; path: string }[] = [];
    for (const parent of nodes) {
      for (const childId of parent.children) {
        const child = nodeMap[childId];
        if (child) {
          list.push({
            key: `${parent.id}->${child.id}`,
            from: parent,
            to: child,
            path: buildOrthogonalPath(parent, child),
          });
        }
      }
    }
    return list;
  }, [nodes, nodeMap]);

  const activeCount = Object.keys(activeNodes).length;

  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        margin: 0,
        padding: 0,
        overflowX: 'auto',
        overflowY: 'hidden',
        backgroundColor: '#0d1117',
        color: '#e6edf3',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        boxSizing: 'border-box',
      }}
    >
      <style>{`
        * {
          box-sizing: border-box;
        }
        html, body, #root {
          margin: 0;
          padding: 0;
          width: 100%;
          height: 100%;
        }
        @keyframes fillWireFromParent {
          from {
            stroke-dashoffset: 400;
          }
          to {
            stroke-dashoffset: 0;
          }
        }
        @keyframes fillNodeBlue {
          0% {
            transform: scale(0.92);
            background-color: #161b22;
            box-shadow: 0 0 0px rgba(59, 130, 246, 0);
          }
          100% {
            transform: scale(1);
            background-color: #2563eb;
            box-shadow: 0 0 18px rgba(59, 130, 246, 0.75);
          }
        }
        .wire-flowing {
          stroke-dasharray: 400;
          stroke-dashoffset: 0;
          animation: fillWireFromParent 0.5s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .node-activating {
          animation: fillNodeBlue 0.5s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `}</style>

      <div
        style={{
          position: 'fixed',
          top: 12,
          left: 16,
          zIndex: 20,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          backgroundColor: 'rgba(22, 27, 34, 0.85)',
          backdropFilter: 'blur(6px)',
          border: '1px solid #30363d',
          borderRadius: 10,
          padding: '8px 14px',
          fontSize: 13,
        }}
      >
        <strong>Árvore de Habilidades</strong>
        <span style={{ color: '#60a5fa', fontWeight: 600 }}>
          Ativos: {activeCount} / {TOTAL_NODES}
        </span>
        <span style={{ color: '#8b949e' }}>
          {ROWS} linhas • Esquerda → Direita • Fluxo 0.5s
        </span>
      </div>

      <div
        style={{
          position: 'relative',
          width: `${canvasWidth}px`,
          height: '100vh',
          minHeight: '100vh',
        }}
      >
        <svg
          width={canvasWidth}
          height="100%"
          viewBox={`0 0 ${canvasWidth} ${canvasHeight}`}
          preserveAspectRatio="none"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
          }}
        >
          {Array.from({ length: ROWS }, (_, r) => {
            const y = PAD_Y + r * ROW_SPACING;
            return (
              <line
                key={`row-guide-${r}`}
                x1={20}
                y1={y}
                x2={canvasWidth - 20}
                y2={y}
                stroke="#1f2937"
                strokeWidth={1}
                strokeDasharray="4 8"
              />
            );
          })}

          {edges.map((edge) => (
            <path
              key={`${edge.key}-base`}
              d={edge.path}
              fill="none"
              stroke="#30363d"
              strokeWidth={2.5}
              strokeLinecap="round"
            />
          ))}

          {edges.map((edge) => {
            const childInfo = activeNodes[edge.to.id];
            const isParentActive = Boolean(activeNodes[edge.from.id]);
            const isActiveWire = Boolean(childInfo && isParentActive);

            if (!isActiveWire) return null;

            const isOriginatingWire = childInfo && childInfo.fromParentId === edge.from.id;

            return (
              <path
                key={`${edge.key}-active-${childInfo ? childInfo.activatedAt : 0}`}
                d={edge.path}
                fill="none"
                stroke="#3b82f6"
                strokeWidth={3}
                strokeLinecap="round"
                className={isOriginatingWire ? 'wire-flowing' : undefined}
              />
            );
          })}
        </svg>

        {nodes.map((node) => {
          const activeInfo = activeNodes[node.id];
          const isActive = Boolean(activeInfo);
          const available = isNodeAvailable(node);
          const topPercent = (node.y / canvasHeight) * 100;

          return (
            <button
              key={node.id}
              type="button"
              onClick={() => handleNodeClick(node)}
              disabled={!available && !isActive}
              title={`Ponto #${node.id + 1} • Linha ${node.row + 1}/${ROWS} • Coluna ${node.col + 1}`}
              style={{
                position: 'absolute',
                left: `${node.x}px`,
                top: `${topPercent}%`,
                transform: 'translate(-50%, -50%)',
                width: '28px',
                height: '28px',
                borderRadius: '9999px',
                border: isActive
                  ? '2px solid #93c5fd'
                  : available
                  ? '2px solid #60a5fa'
                  : '2px solid #484f58',
                backgroundColor: isActive ? '#2563eb' : '#161b22',
                color: isActive ? '#ffffff' : available ? '#e6edf3' : '#6e7681',
                fontSize: '10px',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: available || isActive ? 'pointer' : 'not-allowed',
                opacity: available || isActive ? 1 : 0.45,
                transition: isActive
                  ? 'none'
                  : 'background-color 0.2s ease, border-color 0.2s ease',
                padding: 0,
              }}
              className={isActive ? 'node-activating' : undefined}
            >
              {node.id + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default App;