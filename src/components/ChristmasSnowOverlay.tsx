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
    rot: number;
    rotSpeed: number;
}

/**
 * 기존 소미앱 디자인/레이아웃을 전혀 변경하지 않고 화면 위에 포근한 함박눈이
 * 또렷하게 내리는 연말·크리스마스 캔버스 오버레이 (pointer-events: none)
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
        const count = isMobile ? 46 : 70;
        const flakes: Flake[] = Array.from({ length: count }, (_, idx) => {
            const isCrystal = idx % 5 === 0;
            return {
                x: Math.random() * width,
                y: Math.random() * height,
                r: isCrystal ? 4.8 + Math.random() * 3.6 : 2.6 + Math.random() * 3.5,
                speedY: 22 + Math.random() * 28,
                speedX: (Math.random() - 0.5) * 12,
                phase: Math.random() * Math.PI * 2,
                alpha: 0.65 + Math.random() * 0.32,
                crystal: isCrystal,
                rot: Math.random() * Math.PI,
                rotSpeed: (Math.random() - 0.5) * 0.8,
            };
        });

        let rafId = 0;
        let lastTime = performance.now();

        const drawCrystal = (x: number, y: number, r: number, rot: number) => {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(rot);
            ctx.beginPath();
            for (let i = 0; i < 3; i++) {
                const a = (i * Math.PI) / 3;
                const dx = Math.cos(a) * r;
                const dy = Math.sin(a) * r;
                ctx.moveTo(-dx, -dy);
                ctx.lineTo(dx, dy);
            }
            ctx.stroke();
            // 눈 결정 끝단 작은 가지
            const tip = r * 0.62;
            const branch = r * 0.28;
            ctx.beginPath();
            for (let i = 0; i < 6; i++) {
                const a = (i * Math.PI) / 3;
                const bx = Math.cos(a) * tip;
                const by = Math.sin(a) * tip;
                const aL = a - 0.55;
                const aR = a + 0.55;
                ctx.moveTo(bx, by);
                ctx.lineTo(bx + Math.cos(aL) * branch, by + Math.sin(aL) * branch);
                ctx.moveTo(bx, by);
                ctx.lineTo(bx + Math.cos(aR) * branch, by + Math.sin(aR) * branch);
            }
            ctx.stroke();
            ctx.restore();
        };

        const tick = (now: number) => {
            const dt = Math.min(0.05, (now - lastTime) / 1000);
            lastTime = now;
            const t = now * 0.001;

            ctx.clearRect(0, 0, width, height);

            for (let i = 0; i < flakes.length; i++) {
                const f = flakes[i];
                f.y += f.speedY * dt;
                f.x += (f.speedX + Math.sin(t * 0.95 + f.phase) * 14) * dt;
                f.rot += f.rotSpeed * dt;

                if (f.y > height + 12) {
                    f.y = -12;
                    f.x = Math.random() * width;
                }
                if (f.x > width + 12) f.x = -12;
                if (f.x < -12) f.x = width + 12;

                // 밝은 아이보리 배경에서도 함박눈이 또렷하고 포근하게 보이도록 쿨블루 음영 테두리 + 반투명 광채 적용
                ctx.save();
                ctx.globalAlpha = f.alpha;
                ctx.shadowColor = 'rgba(71, 118, 175, 0.58)';
                ctx.shadowBlur = 5.5;

                if (f.crystal) {
                    ctx.strokeStyle = 'rgba(255, 255, 255, 0.98)';
                    ctx.lineWidth = 1.4;
                    drawCrystal(f.x, f.y, f.r, f.rot);
                } else {
                    const grad = ctx.createRadialGradient(f.x - f.r * 0.25, f.y - f.r * 0.25, f.r * 0.15, f.x, f.y, f.r);
                    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
                    grad.addColorStop(0.68, 'rgba(244, 249, 255, 0.92)');
                    grad.addColorStop(1, 'rgba(186, 218, 248, 0.35)');
                    ctx.fillStyle = grad;
                    ctx.beginPath();
                    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.strokeStyle = 'rgba(130, 172, 218, 0.38)';
                    ctx.lineWidth = 0.65;
                    ctx.stroke();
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
