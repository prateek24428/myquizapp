"use client";

import { useEffect, useRef } from "react";

const colors = ["#8b5cf6", "#a78bfa", "#34d399", "#fbbf24", "#fb7185"];

export default function ScoreCelebration({ score }: { score: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (score < 80 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const pixelRatio = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * pixelRatio;
    canvas.height = window.innerHeight * pixelRatio;
    context.scale(pixelRatio, pixelRatio);

    const pieces = Array.from({ length: 64 }, () => ({
      x: Math.random() * window.innerWidth,
      y: -Math.random() * window.innerHeight * 0.6,
      width: 4 + Math.random() * 5,
      height: 6 + Math.random() * 8,
      speed: 1.5 + Math.random() * 2.5,
      drift: (Math.random() - 0.5) * 1.8,
      rotation: Math.random() * Math.PI,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));

    const startedAt = performance.now();
    let frame = 0;
    const draw = (timestamp: number) => {
      const elapsed = timestamp - startedAt;
      context.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (const piece of pieces) {
        piece.y += piece.speed;
        piece.x += piece.drift;
        piece.rotation += 0.025;
        context.save();
        context.translate(piece.x, piece.y);
        context.rotate(piece.rotation);
        context.fillStyle = piece.color;
        context.fillRect(-piece.width / 2, -piece.height / 2, piece.width, piece.height);
        context.restore();
      }

      if (elapsed < 2000) {
        frame = window.requestAnimationFrame(draw);
      } else {
        context.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    };

    frame = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(frame);
      context.clearRect(0, 0, window.innerWidth, window.innerHeight);
    };
  }, [score]);

  if (score < 80) return null;
  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-50 size-full"
      aria-hidden="true"
    />
  );
}
