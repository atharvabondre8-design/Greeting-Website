import React, { useEffect, useRef } from 'react';
import { ParticleEffectType } from '../types';

interface CursorHeartsProps {
  particleEffect?: ParticleEffectType;
  cursorTrailEnabled?: boolean;
  accentColor?: string;
  secondaryColor?: string;
}

export const CursorHearts: React.FC<CursorHeartsProps> = ({
  particleEffect = 'hearts',
  cursorTrailEnabled = true,
  accentColor = '#fbbf24',
  secondaryColor = '#fb7185'
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (particleEffect === 'none' && !cursorTrailEnabled) {
      const c = canvasRef.current;
      if (c) {
        const ctx = c.getContext('2d');
        ctx?.clearRect(0, 0, c.width, c.height);
      }
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    interface TrailParticle {
      x: number;
      y: number;
      size: number;
      vx: number;
      vy: number;
      alpha: number;
      rotation: number;
      vRot: number;
      color: string;
    }

    interface AmbientParticle {
      x: number;
      y: number;
      size: number;
      vy: number;
      vx: number;
      rotation: number;
      vRot: number;
      opacity: number;
      color: string;
      phase: number;
    }

    const trails: TrailParticle[] = [];
    const ambient: AmbientParticle[] = [];
    const palette = [secondaryColor, accentColor, '#f472b6', '#a78bfa', '#ffffff'];

    const count = particleEffect === 'none' ? 0 : 24;
    for (let i = 0; i < count; i++) {
      ambient.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 6 + 5,
        vy: particleEffect === 'stars' ? (Math.random() - 0.5) * 0.2 : Math.random() * 0.75 + 0.35,
        vx: (Math.random() - 0.5) * 0.4,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.03,
        opacity: Math.random() * 0.45 + 0.25,
        color: palette[i % palette.length],
        phase: Math.random() * Math.PI * 2
      });
    }

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    let lastMouseMove = 0;
    const handleMouseMove = (e: MouseEvent) => {
      if (!cursorTrailEnabled) return;
      const now = Date.now();
      if (now - lastMouseMove < 35) return;
      lastMouseMove = now;

      trails.push({
        x: e.clientX,
        y: e.clientY,
        size: Math.random() * 8 + 5,
        vx: (Math.random() - 0.5) * 1.6,
        vy: -Math.random() * 1.6 - 0.8,
        alpha: 0.9,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.08,
        color: palette[Math.floor(Math.random() * palette.length)]
      });
    };

    const drawHeart = (
      context: CanvasRenderingContext2D,
      x: number,
      y: number,
      size: number,
      color: string,
      alpha: number,
      rotation: number
    ) => {
      context.save();
      context.translate(x, y);
      context.rotate(rotation);
      context.globalAlpha = alpha;
      context.fillStyle = color;
      context.beginPath();
      const topCurveHeight = size * 0.3;
      context.moveTo(0, topCurveHeight);
      context.bezierCurveTo(-size / 2, -topCurveHeight, -size, size / 3, 0, size);
      context.bezierCurveTo(size, size / 3, size / 2, -topCurveHeight, 0, topCurveHeight);
      context.closePath();
      context.fill();
      context.restore();
    };

    const drawStar = (
      context: CanvasRenderingContext2D,
      x: number,
      y: number,
      radius: number,
      color: string,
      alpha: number,
      rotation: number
    ) => {
      context.save();
      context.translate(x, y);
      context.rotate(rotation);
      context.globalAlpha = alpha;
      context.fillStyle = color;
      context.beginPath();
      for (let i = 0; i < 4; i++) {
        const angle = (i * Math.PI) / 2;
        context.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
        const midAngle = angle + Math.PI / 4;
        context.lineTo(Math.cos(midAngle) * (radius * 0.32), Math.sin(midAngle) * (radius * 0.32));
      }
      context.closePath();
      context.fill();
      context.restore();
    };

    const drawFlower = (
      context: CanvasRenderingContext2D,
      x: number,
      y: number,
      size: number,
      color: string,
      alpha: number,
      rotation: number
    ) => {
      context.save();
      context.translate(x, y);
      context.rotate(rotation);
      context.globalAlpha = alpha;
      context.fillStyle = color;
      for (let i = 0; i < 5; i++) {
        context.save();
        context.rotate((i * Math.PI * 2) / 5);
        context.beginPath();
        context.ellipse(0, size * 0.55, size * 0.35, size * 0.55, 0, 0, Math.PI * 2);
        context.fill();
        context.restore();
      }
      context.restore();
    };

    const drawAmbient = (p: AmbientParticle, time: number) => {
      if (particleEffect === 'hearts') {
        drawHeart(ctx, p.x, p.y, p.size * 1.3, p.color, p.opacity, p.rotation);
      } else if (particleEffect === 'petals') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 0.7, p.size * 1.25, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (particleEffect === 'flowers') {
        drawFlower(ctx, p.x, p.y, p.size * 0.85, p.color, p.opacity, p.rotation);
      } else if (particleEffect === 'stars' || particleEffect === 'sparkles') {
        const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(time * 0.002 + p.phase));
        drawStar(ctx, p.x, p.y, p.size * 0.9, p.color, p.opacity * twinkle, p.rotation);
      } else if (particleEffect === 'confetti') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = p.opacity + 0.2;
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size * 0.5, -p.size * 0.28, p.size, p.size * 0.55);
        ctx.restore();
      }
    };

    const render = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      for (const p of ambient) {
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.y * 0.012 + p.phase) * 0.35;
        p.rotation += p.vRot;

        if (p.y > height + 20) {
          p.y = -20;
          p.x = Math.random() * width;
        } else if (p.y < -25) {
          p.y = height + 15;
        }
        if (p.x > width + 20) p.x = -15;
        if (p.x < -20) p.x = width + 15;

        drawAmbient(p, time);
      }

      for (let i = trails.length - 1; i >= 0; i--) {
        const t = trails[i];
        t.x += t.vx;
        t.y += t.vy;
        t.alpha -= 0.025;
        t.rotation += t.vRot;
        if (t.alpha <= 0) {
          trails.splice(i, 1);
        } else {
          if (particleEffect === 'stars' || particleEffect === 'sparkles') {
            drawStar(ctx, t.x, t.y, t.size * 0.85, t.color, t.alpha, t.rotation);
          } else {
            drawHeart(ctx, t.x, t.y, t.size, t.color, t.alpha, t.rotation);
          }
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);
    animationFrameId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, [particleEffect, cursorTrailEnabled, accentColor, secondaryColor]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-20"
    />
  );
};
