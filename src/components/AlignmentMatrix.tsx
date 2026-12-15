import { useEffect, useMemo, useRef } from 'react';
import type { Matrix } from '../lib/types';

const RAMP: Array<[number, [number, number, number]]> = [
  [0, [13, 20, 38]],
  [0.3, [10, 61, 82]],
  [0.62, [0, 148, 176]],
  [1, [120, 252, 255]],
];

const MARGIN = { left: 26, top: 8, bottom: 18, right: 6 };

function rampColor(t: number): string {
  const clamped = Math.min(1, Math.max(0, t));
  for (let k = 1; k < RAMP.length; k += 1) {
    const [t0, c0] = RAMP[k - 1];
    const [t1, c1] = RAMP[k];
    if (clamped <= t1) {
      const f = (clamped - t0) / (t1 - t0 || 1);
      const r = Math.round(c0[0] + (c1[0] - c0[0]) * f);
      const g = Math.round(c0[1] + (c1[1] - c0[1]) * f);
      const b = Math.round(c0[2] + (c1[2] - c0[2]) * f);
      return `rgb(${r}, ${g}, ${b})`;
    }
  }
  return 'rgb(120, 252, 255)';
}

interface AlignmentMatrixProps {
  matrix: Matrix;
  path: Array<[number, number]>;
  hovered: { i: number; j: number } | null;
  onHover: (cell: { i: number; j: number } | null) => void;
  summary: string;
  maxSize?: number;
}

export default function AlignmentMatrix({
  matrix,
  path,
  hovered,
  onHover,
  summary,
  maxSize = 760,
}: AlignmentMatrixProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const geometry = useMemo(() => {
    const usableWidth = maxSize - MARGIN.left - MARGIN.right;
    const usableHeight = maxSize - MARGIN.top - MARGIN.bottom;
    const cell = Math.max(
      1,
      Math.min(24, Math.floor(Math.min(usableWidth / matrix.cols, usableHeight / matrix.rows))),
    );
    return {
      cell,
      width: MARGIN.left + matrix.cols * cell + MARGIN.right,
      height: MARGIN.top + matrix.rows * cell + MARGIN.bottom,
    };
  }, [matrix, maxSize]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const { cell, width, height } = geometry;
    const { rows, cols, values, min, max } = matrix;

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < rows; i += 1) {
      for (let j = 0; j < cols; j += 1) {
        const value = values[i * cols + j];
        const t = max === min ? 0.5 : (value - min) / (max - min);
        ctx.fillStyle = rampColor(t);
        ctx.fillRect(MARGIN.left + j * cell, MARGIN.top + i * cell, cell, cell);
      }
    }

    if (cell >= 7) {
      ctx.strokeStyle = 'rgba(10, 15, 30, 0.35)';
      ctx.lineWidth = 0.5;
      for (let j = 0; j <= cols; j += 1) {
        const x = MARGIN.left + j * cell + 0.5;
        ctx.beginPath();
        ctx.moveTo(x, MARGIN.top);
        ctx.lineTo(x, MARGIN.top + rows * cell);
        ctx.stroke();
      }
      for (let i = 0; i <= rows; i += 1) {
        const y = MARGIN.top + i * cell + 0.5;
        ctx.beginPath();
        ctx.moveTo(MARGIN.left, y);
        ctx.lineTo(MARGIN.left + cols * cell, y);
        ctx.stroke();
      }
    }

    if (path.length > 1) {
      ctx.save();
      ctx.strokeStyle = 'rgba(0, 242, 255, 0.95)';
      ctx.lineWidth = Math.max(1.4, cell * 0.3);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.shadowColor = 'rgba(0, 242, 255, 0.9)';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      path.forEach(([i, j], index) => {
        const x = MARGIN.left + j * cell + cell / 2;
        const y = MARGIN.top + i * cell + cell / 2;
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.restore();
    }

    if (hovered) {
      const x = MARGIN.left + hovered.j * cell;
      const y = MARGIN.top + hovered.i * cell;
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 215, 0, 0.45)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(MARGIN.left, y + cell / 2);
      ctx.lineTo(MARGIN.left + cols * cell, y + cell / 2);
      ctx.moveTo(x + cell / 2, MARGIN.top);
      ctx.lineTo(x + cell / 2, MARGIN.top + rows * cell);
      ctx.stroke();
      ctx.restore();

      ctx.strokeStyle = '#FFD700';
      ctx.lineWidth = Math.max(1.5, cell * 0.32);
      ctx.strokeRect(x + 0.5, y + 0.5, cell - 1, cell - 1);
    }

    if (cell >= 3) {
      const labelStep = cell >= 9 ? 10 : cell >= 5 ? 20 : cell >= 3 ? 50 : 100;
      ctx.font = '500 9px "Source Code Pro", ui-monospace, monospace';
      ctx.fillStyle = 'rgba(148, 163, 184, 0.75)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      for (let j = 0; j < cols; j += labelStep) {
        ctx.fillText(String(j), MARGIN.left + j * cell + cell / 2, height - MARGIN.bottom + 4);
      }
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < rows; i += labelStep) {
        ctx.fillText(String(i), MARGIN.left - 6, MARGIN.top + i * cell + cell / 2);
      }
    }
  }, [matrix, path, hovered, geometry]);

  const cellFromEvent = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left - MARGIN.left;
    const y = event.clientY - rect.top - MARGIN.top;
    const j = Math.floor(x / geometry.cell);
    const i = Math.floor(y / geometry.cell);
    if (i < 0 || j < 0 || i >= matrix.rows || j >= matrix.cols) return null;
    return { i, j };
  };

  return (
    <div className="matrix-scroll">
      <canvas
        ref={canvasRef}
        className="matrix-canvas"
        tabIndex={0}
        aria-label={`${summary} Use the arrow keys to inspect individual cells, Escape to stop.`}
        onMouseMove={(event) => onHover(cellFromEvent(event))}
        onMouseLeave={() => onHover(null)}
        onKeyDown={(event) => {
          const current = hovered ?? { i: 1, j: 1 };
          let { i, j } = current;
          if (event.key === 'ArrowUp') i = Math.max(0, i - 1);
          else if (event.key === 'ArrowDown') i = Math.min(matrix.rows - 1, i + 1);
          else if (event.key === 'ArrowLeft') j = Math.max(0, j - 1);
          else if (event.key === 'ArrowRight') j = Math.min(matrix.cols - 1, j + 1);
          else if (event.key === 'Escape') {
            onHover(null);
            return;
          } else return;
          event.preventDefault();
          onHover({ i, j });
        }}
      />
    </div>
  );
}
