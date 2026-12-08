import React, { useEffect, useRef } from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';

interface Props {
  visible: boolean;
  title: string;
  subtitle: string;
  onDismiss: () => void;
}

const COLORS = ['#C8F135', '#38BDF8', '#FFFFFF', '#FB923C'];

export const MinimalCelebration: React.FC<Props> = ({ visible, title, subtitle, onDismiss }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!visible) return;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReduced && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        const particles = Array.from({ length: 42 }, () => ({
          x: canvas.width / 2 + (Math.random() - 0.5) * 140,
          y: canvas.height * 0.35,
          vx: (Math.random() - 0.5) * 10,
          vy: -Math.random() * 8 - 3,
          size: Math.random() * 5 + 3,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          alpha: 1
        }));

        let frame = 0;
        let rafId = 0;
        const draw = () => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          particles.forEach((p) => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.32;
            p.alpha -= 0.016;
            if (p.alpha > 0) {
              ctx.globalAlpha = p.alpha;
              ctx.fillStyle = p.color;
              ctx.fillRect(p.x, p.y, p.size, p.size * 0.6);
            }
          });
          frame++;
          if (frame < 65) rafId = requestAnimationFrame(draw);
          else ctx.clearRect(0, 0, canvas.width, canvas.height);
        };
        rafId = requestAnimationFrame(draw);
        return () => cancelAnimationFrame(rafId);
      }
    }
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    const t = setTimeout(onDismiss, 4000);
    return () => clearTimeout(t);
  }, [visible, onDismiss]);

  if (!visible) return null;

  return (
    <>
      <canvas
        ref={canvasRef}
        className="fixed inset-0 z-50 pointer-events-none"
        aria-hidden="true"
      />
      <div
        onClick={onDismiss}
        className="fixed bottom-24 md:bottom-8 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-md cursor-pointer rounded-2xl bg-[var(--surface)]/95 backdrop-blur-xl border border-[#C8F135]/50 px-4 py-3.5 shadow-2xl flex items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#C8F135] text-black flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold text-[var(--accent-text)] truncate">{title}</div>
            <div className="text-xs text-[var(--text-muted)] truncate mt-0.5">{subtitle}</div>
          </div>
        </div>
        <ArrowRight className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
      </div>
    </>
  );
};
