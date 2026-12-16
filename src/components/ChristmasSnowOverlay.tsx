'use client';

import { useEffect, useRef } from 'react';

interface Flake {
    x: number;
    y: number;
    r: number;
    speedY: number;
    speedX: number;
    phase: number;
    alpha: number;
    crystal: boolean;
}

/**
 * 기존 소미앱 디자인/레이아웃을 전혀 변경하지 않고 화면 위에 은은하게 눈이 내리는
 * 연말·크리스마스 캔버스 오버레이 (pointer-events: none)
 */
export default function ChristmasSnowOverlay() {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const reducedMotion =
            window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reducedMotion) return;

        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let width = window.innerWidth;
        let height = window.innerHeight;
        let dpr = Math.min(window.devicePixelRatio || 1, 2);

        const resize = () => {
            width = window.innerWidth;
            height = window.innerHeight;
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            canvas.style.width = `${width}px`;
            canvas.style.height = `${height}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        resize();

        const isMobile = width < 640;
        const count = isMobile ? 34 : 52;
        const flakes: Flake[] = Array.from({ length: count }, (_, idx) => ({
            x: Math.random() * width,
            y: Math.random() * height,
            r: 1.6 + Math.random() * 2.8,
            speedY: 18 + Math.random() * 26,
            speedX: (Math.random() - 0.5) * 10,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.48 + Math.random() * 0.42,
            crystal: idx % 7 === 0,
        }));

        let rafId = 0;
        let lastTime = performance.now();

        const drawCrystal = (x: number, y: number, r: number) => {
            ctx.beginPath();
            for (let i = 0; i < 6; i++) {
                const a = (i * Math.PI) / 3;
                ctx.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r);
                ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
            }
            ctx.stroke();
        };

        const tick = (now: number) => {
            const dt = Math.min(0.05, (now - lastTime) / 1000);
            lastTime = now;
            const t = now * 0.001;

            ctx.clearRect(0, 0, width, height);

            for (let i = 0; i < flakes.length; i++) {
                const f = flakes[i];
                f.y += f.speedY * dt;
                f.x += (f.speedX + Math.sin(t * 0.9 + f.phase) * 11) * dt;

                if (f.y > height + 8) {
                    f.y = -8;
                    f.x = Math.random() * width;
                }
                if (f.x > width + 8) f.x = -8;
                if (f.x < -8) f.x = width + 8;

                // 밝은 아이보리(#FFF8F0) 배경에서도 선명하고 영롱하게 보이도록 은은한 쿨블루 테두리 광채 적용
                ctx.save();
                ctx.globalAlpha = f.alpha;
                ctx.shadowColor = 'rgba(125, 165, 210, 0.55)';
                ctx.shadowBlur = 4;

                if (f.crystal) {
                    ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
                    ctx.lineWidth = 1.15;
                    drawCrystal(f.x, f.y, f.r * 1.45);
                } else {
                    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
                    ctx.beginPath();
                    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.restore();
            }

            rafId = window.requestAnimationFrame(tick);
        };

        rafId = window.requestAnimationFrame(tick);
        window.addEventListener('resize', resize);

        return () => {
            window.cancelAnimationFrame(rafId);
            window.removeEventListener('resize', resize);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100vw',
                height: '100vh',
                pointerEvents: 'none',
                zIndex: 45,
            }}
        />
    );
}
