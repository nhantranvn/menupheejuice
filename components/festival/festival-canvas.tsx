"use client";

import React, { useEffect, useRef } from "react";
import { useTheme } from "@/components/providers/theme-provider";

interface Particle {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  speedX: number;
  opacity: number;
  rotation?: number;
  rotationSpeed?: number;
  type?: "mai" | "dao";
}

export function FestivalCanvas() {
  const { activeTheme, enableFallingEffect } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (activeTheme === "default" || !enableFallingEffect) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const particleCount = width < 640 ? 30 : 60;
    const particles: Particle[] = [];

    for (let i = 0; i < particleCount; i++) {
      if (activeTheme === "christmas") {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: Math.random() * 2.8 + 1.2,
          speedY: Math.random() * 1.5 + 0.6,
          speedX: (Math.random() - 0.5) * 0.8,
          opacity: Math.random() * 0.6 + 0.3,
        });
      } else if (activeTheme === "tet") {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: Math.random() * 6 + 4.5,
          speedY: Math.random() * 1.2 + 0.7,
          speedX: Math.random() * 1.2 - 0.4,
          opacity: Math.random() * 0.55 + 0.35,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.035,
          type: Math.random() > 0.45 ? "mai" : "dao",
        });
      }
    }

    const drawPetal = (
      ctx: CanvasRenderingContext2D,
      x: number,
      y: number,
      size: number,
      rotation: number,
      color: string
    ) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(size / 2, -size / 2, size, 0);
      ctx.quadraticCurveTo(size / 2, size / 2, 0, 0);
      ctx.fill();
      ctx.restore();
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (activeTheme === "christmas") {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${p.opacity})`;
          ctx.shadowBlur = 4;
          ctx.shadowColor = "rgba(255, 255, 255, 0.8)";
          ctx.fill();
        } else if (activeTheme === "tet") {
          const color =
            p.type === "mai"
              ? `rgba(251, 191, 36, ${p.opacity})`
              : `rgba(244, 114, 182, ${p.opacity})`;

          p.rotation = (p.rotation || 0) + (p.rotationSpeed || 0.02);
          drawPetal(ctx, p.x, p.y, p.radius, p.rotation, color);
        }

        p.y += p.speedY;
        p.x += p.speedX;

        if (p.y > height) {
          p.y = -10;
          p.x = Math.random() * width;
        }
        if (p.x > width) p.x = 0;
        if (p.x < 0) p.x = width;
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [activeTheme, enableFallingEffect]);

  if (activeTheme === "default" || !enableFallingEffect) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-30 h-full w-full"
    />
  );
}
