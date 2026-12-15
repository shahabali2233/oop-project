import { useEffect, useRef } from 'react';

const GLYPHS = ['A', 'C', 'G', 'T'];

/**
 * The double helix: two out-of-phase strands with base-pair rungs and a
 * scanning line that "reads" each pair as it passes. Honours reduced motion by
 * rendering a single static frame.
 */
export default function HelixCanvas({ className = '' }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let frameId = 0;
    let phase = reduced ? 1.1 : 0;
    let tick = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(rect.width, 1);
      height = Math.max(rect.height, 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      const mid = height * 0.52;
      const amplitude = Math.min(height * 0.34, 210);
      const cycles = 2.4;
      const yA = (x: number) => mid + amplitude * Math.sin((x / width) * Math.PI * cycles + phase);
      const yB = (x: number) =>
        mid + amplitude * Math.sin((x / width) * Math.PI * cycles + phase + Math.PI);

      const scanX = ((tick * 0.0024) % 1.5) * width - width * 0.25;

      // Base-pair rungs.
      const step = Math.max(15, width / 58);
      for (let x = step / 2; x < width; x += step) {
        const a = yA(x);
        const b = yB(x);
        const nearScan = Math.abs(x - scanX) < step * 2.4;
        const closeness = 1 - Math.abs(a - b) / (2 * amplitude);
        ctx.lineWidth = nearScan ? 1.6 : 1;
        ctx.strokeStyle = nearScan
          ? 'rgba(0, 242, 255, 0.9)'
          : `rgba(148, 163, 184, ${(0.05 + 0.2 * closeness).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(x, a);
        ctx.lineTo(x, b);
        ctx.stroke();

        if (step > 22) {
          const glyph = GLYPHS[Math.round(x / step) % GLYPHS.length];
          ctx.font = '500 9px "Source Code Pro", ui-monospace, monospace';
          ctx.fillStyle = nearScan ? 'rgba(0, 242, 255, 0.95)' : 'rgba(148, 163, 184, 0.35)';
          ctx.fillText(glyph, x + 3, a - 7);
        }
      }

      const strokeStrand = (fn: (x: number) => number, color: string, glow: string) => {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.8;
        ctx.shadowColor = glow;
        ctx.shadowBlur = 22;
        ctx.beginPath();
        for (let x = 0; x <= width; x += 3) {
          const y = fn(x);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();
      };

      strokeStrand(yA, 'rgba(0, 242, 255, 0.85)', 'rgba(0, 242, 255, 0.75)');
      strokeStrand(yB, 'rgba(255, 215, 0, 0.6)', 'rgba(255, 215, 0, 0.45)');

      // Scanning line.
      if (scanX > -40 && scanX < width + 40) {
        const gradient = ctx.createLinearGradient(scanX, 0, scanX, height);
        gradient.addColorStop(0, 'rgba(0, 242, 255, 0)');
        gradient.addColorStop(0.5, 'rgba(0, 242, 255, 0.55)');
        gradient.addColorStop(1, 'rgba(0, 242, 255, 0)');
        ctx.save();
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 1.4;
        ctx.shadowColor = 'rgba(0, 242, 255, 0.8)';
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.moveTo(scanX, 0);
        ctx.lineTo(scanX, height);
        ctx.stroke();

        for (const y of [yA(scanX), yB(scanX)]) {
          ctx.fillStyle = '#00F2FF';
          ctx.beginPath();
          ctx.arc(scanX, y, 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    };

    const loop = () => {
      tick += 1;
      phase += 0.006;
      draw();
      frameId = window.requestAnimationFrame(loop);
    };

    resize();
    if (reduced) {
      draw();
    } else {
      frameId = window.requestAnimationFrame(loop);
    }

    const observer = new ResizeObserver(() => {
      resize();
      if (reduced) draw();
    });
    observer.observe(canvas);

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frameId);
    };
  }, []);

  return <canvas ref={canvasRef} className={`helix-canvas ${className}`.trim()} aria-hidden="true" />;
}
