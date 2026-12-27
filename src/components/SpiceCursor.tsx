import { useEffect, useRef, useState } from 'react';

interface Spark {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  size: number;
  color: string;
  life: number;
}

const SPARK_COLORS = ['#ffb020', '#ff7a3d', '#ff4d2e', '#fdaf1e', '#ffddb1'];

export function SpiceCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [pressed, setPressed] = useState(false);

  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const targetRef = useRef({ x: -100, y: -100 });
  const ringPosRef = useRef({ x: -100, y: -100 });
  const sparksRef = useRef<Spark[]>([]);
  const sparkIdRef = useRef(0);
  const lastSpawnRef = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;
    setEnabled(true);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d') || null;

    const resize = () => {
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const spawnBurst = (x: number, y: number, count: number, speed: number) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const mag = (0.4 + Math.random() * 0.9) * speed;
        sparksRef.current.push({
          id: sparkIdRef.current++,
          x,
          y,
          dx: Math.cos(angle) * mag,
          dy: Math.sin(angle) * mag - 0.5,
          size: 2.5 + Math.random() * 3.5,
          color: SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)],
          life: 1,
        });
      }
      if (sparksRef.current.length > 70) {
        sparksRef.current = sparksRef.current.slice(-70);
      }
    };

    const onMove = (e: MouseEvent) => {
      targetRef.current.x = e.clientX;
      targetRef.current.y = e.clientY;
      setVisible(true);

      const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
      const isInteractive = Boolean(el && el.closest('button, a, input, select, textarea, label, [role="switch"]'));
      setHovering(isInteractive);

      const now = performance.now();
      if (now - lastSpawnRef.current > 32) {
        lastSpawnRef.current = now;
        spawnBurst(e.clientX, e.clientY, 1, 1.3);
      }
    };

    const onDown = (e: MouseEvent) => {
      setPressed(true);
      spawnBurst(e.clientX, e.clientY, 10, 3.6);
    };

    const onUp = () => setPressed(false);
    const onLeave = () => setVisible(false);

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);
    document.addEventListener('mouseleave', onLeave);

    let rafId = 0;
    const tick = () => {
      const { x, y } = targetRef.current;
      ringPosRef.current.x += (x - ringPosRef.current.x) * 0.18;
      ringPosRef.current.y += (y - ringPosRef.current.y) * 0.18;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${x - 4}px, ${y - 4}px, 0)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringPosRef.current.x - 18}px, ${ringPosRef.current.y - 18}px, 0)`;
      }

      if (ctx && canvas) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const next: Spark[] = [];
        for (const s of sparksRef.current) {
          s.x += s.dx;
          s.y += s.dy;
          s.dy += 0.04;
          s.life -= 0.032;
          if (s.life > 0) {
            ctx.globalAlpha = s.life * 0.85;
            ctx.fillStyle = s.color;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.size * s.life, 0, Math.PI * 2);
            ctx.fill();
            next.push(s);
          }
        }
        ctx.globalAlpha = 1;
        sparksRef.current = next;
      }

      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[100] overflow-hidden" aria-hidden="true">
      {/* Subtle spice ember trail canvas */}
      <canvas ref={canvasRef} className="w-full h-full block" />

      {/* Soft trailing saffron ring */}
      <div
        ref={ringRef}
        className={`fixed top-0 left-0 w-9 h-9 rounded-full border-2 border-primary-container/80 transition-[opacity,scale,background-color] duration-150 ${
          visible ? 'opacity-100' : 'opacity-0'
        } ${hovering ? 'scale-150 bg-secondary-container/20 border-secondary-container' : ''} ${
          pressed ? 'scale-75 bg-primary-container/30' : ''
        }`}
        style={{
          boxShadow: '0 0 18px rgba(255, 122, 61, 0.45)',
        }}
      />

      {/* Crisp center ember dot */}
      <div
        ref={dotRef}
        className={`fixed top-0 left-0 w-2 h-2 rounded-full spice-gradient transition-opacity duration-150 ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          boxShadow: '0 0 8px rgba(255, 176, 32, 0.9)',
        }}
      />
    </div>
  );
}
