'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

function getNewYearLabelYear(): number {
    const now = new Date();
    // 11월~12월에는 다가오는 새해 연도 표시, 1월~10월에는 올해 연도 표시
    return now.getMonth() >= 10 ? now.getFullYear() + 1 : now.getFullYear();
}

function playSunriseChime() {
    if (typeof window === 'undefined') return;
    try {
        const AudioCtx =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        if (ctx.state === 'suspended') {
            ctx.resume().catch(() => {});
        }
        // 여명처럼 따뜻하게 퍼지는 상승 하프 화음 (Fmaj9: F5 - A5 - C6 - E6 - G6)
        const notes = [698.46, 880.0, 1046.5, 1318.51, 1567.98];
        notes.forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const harmonic = ctx.createOscillator();
            const gain = ctx.createGain();
            const harmGain = ctx.createGain();
            const t0 = ctx.currentTime + idx * 0.1;

            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, t0);
            harmonic.type = 'triangle';
            harmonic.frequency.setValueAtTime(freq * 1.5, t0);

            harmGain.gain.setValueAtTime(0.14, t0);
            gain.gain.setValueAtTime(0.0001, t0);
            gain.gain.exponentialRampToValueAtTime(0.075, t0 + 0.03);
            gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.15);

            osc.connect(gain);
            harmonic.connect(harmGain);
            harmGain.connect(gain);
            gain.connect(ctx.destination);

            osc.start(t0);
            harmonic.start(t0);
            osc.stop(t0 + 1.2);
            harmonic.stop(t0 + 1.2);
        });
        window.setTimeout(() => {
            ctx.close().catch(() => {});
        }, 1900);
    } catch {
        // 오디오 차단 환경에서는 무음으로 안전 통과
    }
}

interface LanternParticle {
    x: number;
    y: number;
    z: number;
    vy: number;
    vx: number;
    phase: number;
    size: number;
    isLantern: boolean;
}

interface Bird {
    x: number;
    y: number;
    speed: number;
    scale: number;
    phase: number;
}

/**
 * 소미앱 홈 화면 하단에 고정되는 3D 원근 일출 배경 HUD
 * - 5겹 3D 시차 산맥 + 3D 원근 파도/윤슬 + 볼류메트릭 태양광 + 부유 빛망울/풍등
 * - 배경 전체 pointer-events: none (우측 작은 새해 축복 버튼만 터치 가능)
 */
export default function HomeNewYearHud() {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const flareBoostRef = useRef<number>(0);
    const [showBubble, setShowBubble] = useState(false);
    const [greetingIdx, setGreetingIdx] = useState(0);
    const hideTimerRef = useRef<number | null>(null);

    const newYear = useMemo(() => getNewYearLabelYear(), []);
    const greetings = useMemo(
        () => [
            `🌅 ${newYear}년 새해가 밝았습니다! 주님의 새 은혜가 매일 아침 새롭게 임하시길 축복합니다 ✨`,
            '✨ 보라 내가 새 일을 행하리니 이제 나타낼 것이라 (사 43:19)',
            '🙏 여호와의 인자와 긍휼이 무궁하시므로 아침마다 새로우니 주의 성실하심이 크시도소이다 (애 3:22-23)',
            `💛 ${newYear}년 한 해, 말씀의 빛을 따라 평강과 기쁨이 넘치는 걸음 되세요!`,
        ],
        [newYear]
    );

    useEffect(() => {
        return () => {
            if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
        };
    }, []);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const reducedMotion =
            window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        let width = 600;
        let height = 165;
        let dpr = Math.min(window.devicePixelRatio || 1, 2);

        const resize = () => {
            const rect = canvas.getBoundingClientRect();
            width = Math.max(320, rect.width || window.innerWidth);
            height = Math.max(130, rect.height || 165);
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        resize();

        const particles: LanternParticle[] = Array.from({ length: 24 }, (_, idx) => ({
            x: (Math.random() - 0.5) * 2.2,
            y: Math.random() * 0.9,
            z: 1.5 + Math.random() * 8.5,
            vy: 0.045 + Math.random() * 0.06,
            vx: (Math.random() - 0.5) * 0.025,
            phase: Math.random() * Math.PI * 2,
            size: idx % 4 === 0 ? 3.2 : 1.7 + Math.random() * 1.4,
            isLantern: idx % 4 === 0,
        }));

        const birds: Bird[] = [
            { x: 0.25, y: 0.34, speed: 0.018, scale: 1.0, phase: 0.2 },
            { x: 0.31, y: 0.31, speed: 0.015, scale: 0.78, phase: 1.4 },
            { x: 0.68, y: 0.37, speed: 0.013, scale: 0.65, phase: 2.5 },
        ];

        // 5겹 3D 산맥 레이어 정의 (깊이별 색감과 고도)
        const mountainLayers = [
            {
                depth: 0.22,
                baseY: 0.57,
                amp: 0.14,
                freq: 3.1,
                seed: 0.4,
                fillTop: 'rgba(139, 92, 166, 0.52)',
                fillBot: 'rgba(91, 61, 130, 0.68)',
                rim: 'rgba(253, 186, 116, 0.45)',
            },
            {
                depth: 0.38,
                baseY: 0.59,
                amp: 0.125,
                freq: 4.0,
                seed: 1.7,
                fillTop: 'rgba(109, 68, 135, 0.66)',
                fillBot: 'rgba(67, 45, 102, 0.80)',
                rim: 'rgba(253, 210, 130, 0.58)',
            },
            {
                depth: 0.56,
                baseY: 0.62,
                amp: 0.105,
                freq: 5.2,
                seed: 3.1,
                fillTop: 'rgba(79, 53, 107, 0.78)',
                fillBot: 'rgba(46, 33, 74, 0.90)',
                rim: 'rgba(251, 191, 36, 0.68)',
            },
            {
                depth: 0.76,
                baseY: 0.645,
                amp: 0.085,
                freq: 6.4,
                seed: 4.6,
                fillTop: 'rgba(52, 37, 79, 0.88)',
                fillBot: 'rgba(29, 24, 54, 0.95)',
                rim: 'rgba(253, 224, 71, 0.55)',
            },
        ];

        const ridgeHeight = (u: number, freq: number, seed: number) => {
            // 중앙 계곡(u ~ 0.5)은 낮게 파서 일출 태양이 중앙 계곡 위로 웅장하게 떠오르게 함
            const valley = 1 - 0.55 * Math.exp(-Math.pow((u - 0.5) / 0.22, 2));
            const h =
                Math.sin(u * Math.PI * freq + seed) * 0.5 +
                Math.sin(u * Math.PI * freq * 2.17 + seed * 1.9) * 0.3 +
                Math.cos(u * Math.PI * freq * 4.3 + seed * 0.7) * 0.2;
            return Math.max(0.05, (0.55 + h * 0.45) * valley);
        };

        let rafId = 0;
        let lastTime = performance.now();
        const startTime = lastTime;

        const renderFrame = (now: number) => {
            const dt = Math.min(0.05, (now - lastTime) / 1000);
            lastTime = now;
            const elapsed = (now - startTime) * 0.001;

            if (flareBoostRef.current > 0) {
                flareBoostRef.current = Math.max(0, flareBoostRef.current - dt * 0.9);
            }
            const boost = flareBoostRef.current;

            // 첫 6초간 지평선 아래에서 서서히 떠오른 뒤, 우아하게 빛나며 호흡
            const introRise = reducedMotion ? 1 : Math.min(1, elapsed / 5.5);
            const easedRise = 1 - Math.pow(1 - introRise, 3);
            const breathe = reducedMotion ? 0 : Math.sin(elapsed * 0.55) * 0.018;

            // 3D 카메라 미세 패럴랙스 드리프트
            const camX = reducedMotion ? 0 : Math.sin(elapsed * 0.35) * 0.032;
            const camY = reducedMotion ? 0 : Math.cos(elapsed * 0.42) * 0.008;

            const horizonY = height * 0.62;
            const sunX = width * (0.5 - camX * 0.25);
            const sunY =
                horizonY -
                height * (0.04 + easedRise * 0.22 + breathe + boost * 0.02);

            ctx.clearRect(0, 0, width, height);

            // 1. 여명 대기 그라데이션 (상단은 투명하게 페이드)
            const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY + 18);
            skyGrad.addColorStop(0, 'rgba(255, 245, 230, 0)');
            skyGrad.addColorStop(0.32, 'rgba(254, 215, 170, 0.28)');
            skyGrad.addColorStop(0.65, 'rgba(251, 146, 60, 0.56)');
            skyGrad.addColorStop(1, 'rgba(244, 114, 182, 0.72)');
            ctx.fillStyle = skyGrad;
            ctx.fillRect(0, 0, width, horizonY + 18);

            // 태양 중심 방사형 광휘 (Atmospheric Glow)
            const bloomRadius = Math.max(width * 0.42, 220) * (1 + boost * 0.25);
            const sunBloom = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, bloomRadius);
            sunBloom.addColorStop(0, `rgba(255, 253, 232, ${0.95})`);
            sunBloom.addColorStop(0.14, `rgba(254, 240, 138, ${0.78 + boost * 0.15})`);
            sunBloom.addColorStop(0.36, `rgba(251, 146, 60, ${0.42 + boost * 0.15})`);
            sunBloom.addColorStop(0.7, 'rgba(244, 114, 182, 0.14)');
            sunBloom.addColorStop(1, 'rgba(255, 245, 230, 0)');
            ctx.fillStyle = sunBloom;
            ctx.fillRect(0, 0, width, horizonY + 30);

            // 2. 볼류메트릭 3D 태양광 샤프트 (God Rays)
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            const rayCount = 9;
            for (let i = 0; i < rayCount; i++) {
                const angleBase = -Math.PI * 0.92 + (i / (rayCount - 1)) * (Math.PI * 0.84);
                const angle = angleBase + (reducedMotion ? 0 : Math.sin(elapsed * 0.4 + i * 1.1) * 0.045);
                const rayLen = height * (0.88 + (i % 3) * 0.12);
                const spread = 0.055 + (i % 2) * 0.035;
                const alpha = (0.045 + 0.025 * Math.sin(elapsed * 0.9 + i * 1.7) + boost * 0.06) * easedRise;

                const rayGrad = ctx.createLinearGradient(
                    sunX,
                    sunY,
                    sunX + Math.cos(angle) * rayLen,
                    sunY + Math.sin(angle) * rayLen
                );
                rayGrad.addColorStop(0, `rgba(254, 243, 199, ${alpha})`);
                rayGrad.addColorStop(0.55, `rgba(253, 186, 116, ${alpha * 0.45})`);
                rayGrad.addColorStop(1, 'rgba(253, 186, 116, 0)');

                ctx.fillStyle = rayGrad;
                ctx.beginPath();
                ctx.moveTo(sunX, sunY);
                ctx.lineTo(
                    sunX + Math.cos(angle - spread) * rayLen,
                    sunY + Math.sin(angle - spread) * rayLen
                );
                ctx.lineTo(
                    sunX + Math.cos(angle + spread) * rayLen,
                    sunY + Math.sin(angle + spread) * rayLen
                );
                ctx.closePath();
                ctx.fill();
            }
            ctx.restore();

            // 3. 떠오르는 3D 태양 본체 & 코로나 링
            const sunRadius = Math.min(30, width * 0.062) * (1 + boost * 0.12);
            const coronaGrad = ctx.createRadialGradient(sunX, sunY, sunRadius * 0.7, sunX, sunY, sunRadius * 2.2);
            coronaGrad.addColorStop(0, 'rgba(255, 255, 245, 0.98)');
            coronaGrad.addColorStop(0.42, 'rgba(253, 224, 71, 0.75)');
            coronaGrad.addColorStop(0.75, 'rgba(251, 146, 60, 0.25)');
            coronaGrad.addColorStop(1, 'rgba(251, 146, 60, 0)');
            ctx.fillStyle = coronaGrad;
            ctx.beginPath();
            ctx.arc(sunX, sunY, sunRadius * 2.2, 0, Math.PI * 2);
            ctx.fill();

            const discGrad = ctx.createRadialGradient(
                sunX - sunRadius * 0.2,
                sunY - sunRadius * 0.2,
                1,
                sunX,
                sunY,
                sunRadius
            );
            discGrad.addColorStop(0, '#FFFFFF');
            discGrad.addColorStop(0.65, '#FEF08A');
            discGrad.addColorStop(1, '#F59E0B');
            ctx.fillStyle = discGrad;
            ctx.beginPath();
            ctx.arc(sunX, sunY, sunRadius, 0, Math.PI * 2);
            ctx.fill();

            // 4. 5겹 3D 시차 산맥 레이어 렌더링 (원경 -> 근경)
            const steps = 48;
            mountainLayers.forEach((layer) => {
                const shiftX = -camX * layer.depth * width * 0.9;
                const shiftY = camY * layer.depth * height * 1.4;
                const basePy = height * layer.baseY + shiftY;
                const ampPx = height * layer.amp;

                const grad = ctx.createLinearGradient(0, basePy - ampPx, 0, horizonY + 12);
                grad.addColorStop(0, layer.fillTop);
                grad.addColorStop(1, layer.fillBot);

                ctx.beginPath();
                ctx.moveTo(-20, horizonY + 16);
                for (let s = 0; s <= steps; s++) {
                    const u = s / steps;
                    const px = -20 + u * (width + 40);
                    const sampleU = u - shiftX / (width * 1.5);
                    const py = basePy - ridgeHeight(sampleU, layer.freq, layer.seed) * ampPx;
                    ctx.lineTo(px, py);
                }
                ctx.lineTo(width + 20, horizonY + 16);
                ctx.closePath();
                ctx.fillStyle = grad;
                ctx.fill();

                // 태양빛을 받는 능선 림라이트 (Rim Light)
                ctx.beginPath();
                for (let s = 0; s <= steps; s++) {
                    const u = s / steps;
                    const px = -20 + u * (width + 40);
                    const sampleU = u - shiftX / (width * 1.5);
                    const py = basePy - ridgeHeight(sampleU, layer.freq, layer.seed) * ampPx;
                    if (s === 0) ctx.moveTo(px, py);
                    else ctx.lineTo(px, py);
                }
                const rimGrad = ctx.createLinearGradient(sunX - width * 0.35, 0, sunX + width * 0.35, 0);
                rimGrad.addColorStop(0, 'rgba(253, 224, 71, 0)');
                rimGrad.addColorStop(0.5, layer.rim);
                rimGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
                ctx.strokeStyle = rimGrad;
                ctx.lineWidth = 1.6;
                ctx.stroke();
            });

            // 5. 계곡 사이 아침 물안개 레이어
            const mistGrad = ctx.createLinearGradient(0, horizonY - 14, 0, horizonY + 10);
            mistGrad.addColorStop(0, 'rgba(255, 237, 213, 0)');
            mistGrad.addColorStop(0.55, 'rgba(255, 241, 222, 0.38)');
            mistGrad.addColorStop(1, 'rgba(255, 237, 213, 0)');
            ctx.fillStyle = mistGrad;
            ctx.fillRect(0, horizonY - 14, width, 24);

            // 6. 3D 원근 투영 바다/호수 (Perspective Z-Depth Water & Sun Glitter Path)
            const waterGrad = ctx.createLinearGradient(0, horizonY, 0, height);
            waterGrad.addColorStop(0, '#432B63');
            waterGrad.addColorStop(0.35, '#2A2352');
            waterGrad.addColorStop(0.75, '#1B1B3F');
            waterGrad.addColorStop(1, '#121530');
            ctx.fillStyle = waterGrad;
            ctx.fillRect(0, horizonY, width, height - horizonY);

            // 3D 원근 수면 반사광 (태양 아래로 원근감 있게 퍼지는 빛의 길)
            const waterSunGrad = ctx.createRadialGradient(
                sunX,
                horizonY + 4,
                6,
                sunX,
                height * 0.92,
                width * 0.42
            );
            waterSunGrad.addColorStop(0, `rgba(254, 240, 138, ${0.65 * easedRise})`);
            waterSunGrad.addColorStop(0.35, `rgba(251, 146, 60, ${0.32 * easedRise})`);
            waterSunGrad.addColorStop(1, 'rgba(251, 146, 60, 0)');
            ctx.fillStyle = waterSunGrad;
            ctx.fillRect(0, horizonY, width, height - horizonY);

            // 진짜 3D Z-깊이 투영 파도 격자 + 금빛 윤슬 스페큘러
            const zRows = 16;
            const xCols = 22;
            const fovY = (height - horizonY) * 1.45;
            const zNear = 1.45;
            const zFar = 15.0;

            for (let r = 0; r < zRows; r++) {
                // 원경 -> 근경 순서로 Z 계산 (지수 분포로 지평선 부근 촘촘하게)
                const tRow = r / (zRows - 1);
                const z = zFar * Math.pow(zNear / zFar, tRow);
                const invZ = 1 / z;
                const baseScreenY = horizonY + fovY * invZ;
                if (baseScreenY > height + 6) continue;

                const waveAmp = 2.2 * invZ;
                const rowAlpha = 0.12 + 0.35 * tRow;

                ctx.beginPath();
                for (let c = 0; c <= xCols; c++) {
                    const u = (c / xCols) * 2 - 1; // -1 .. 1
                    const worldX = u * 1.35 * z;
                    const screenX = width * 0.5 + ((worldX - camX * 1.8) / z) * (width * 0.55);
                    const waveOffset =
                        Math.sin(worldX * 2.2 + elapsed * 1.7 + z * 1.1) * waveAmp +
                        Math.cos(worldX * 4.5 - elapsed * 1.2) * (waveAmp * 0.45);
                    const screenY = baseScreenY + waveOffset;
                    if (c === 0) ctx.moveTo(screenX, screenY);
                    else ctx.lineTo(screenX, screenY);
                }
                ctx.strokeStyle = `rgba(148, 163, 215, ${rowAlpha * 0.42})`;
                ctx.lineWidth = Math.max(0.6, 1.4 * invZ);
                ctx.stroke();

                // 태양 반사 경로(윤슬) 금빛 하이라이트 조각들
                const glitterCount = 6;
                for (let g = 0; g < glitterCount; g++) {
                    const jitter = Math.sin(elapsed * 2.1 + r * 3.7 + g * 5.3);
                    const laneHalfW = (0.04 + 0.14 * tRow) * width;
                    const gx = sunX + jitter * laneHalfW;
                    const gw = (5 + 18 * tRow) * (0.65 + 0.35 * Math.cos(elapsed * 2.6 + r + g));
                    const gy = baseScreenY + Math.sin(gx * 0.05 + elapsed * 2) * waveAmp;
                    const gAlpha = (0.28 + 0.42 * Math.abs(Math.sin(elapsed * 2.4 + r * 1.9 + g))) * easedRise;

                    ctx.fillStyle = `rgba(254, 240, 138, ${gAlpha})`;
                    ctx.beginPath();
                    ctx.ellipse(gx, gy, Math.max(2, gw * 0.5), Math.max(0.8, 1.3 * invZ), 0, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            // 7. 3D 깊이 정렬된 새해 소망 풍등 & 금빛 빛망울
            particles.sort((a, b) => b.z - a.z);
            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                if (!reducedMotion) {
                    p.y += p.vy * dt;
                    p.x += (p.vx + Math.sin(elapsed * 0.8 + p.phase) * 0.015) * dt;
                    if (p.y > 0.96) {
                        p.y = 0.12 + Math.random() * 0.15;
                        p.x = (Math.random() - 0.5) * 2.1;
                        p.z = 1.6 + Math.random() * 8.0;
                    }
                }
                const invZ = 1 / p.z;
                const sx = width * 0.5 + (p.x - camX * 0.6) * width * 0.52 * (0.35 + invZ * 0.65);
                const sy = horizonY + 8 - p.y * (horizonY - 12);
                const rad = p.size * (0.45 + invZ * 1.45);
                const twinkle = 0.55 + 0.45 * Math.sin(elapsed * 2.3 + p.phase);

                if (p.isLantern) {
                    // 따뜻한 주황-금빛 풍등 글로우
                    const glow = ctx.createRadialGradient(sx, sy, 0.5, sx, sy, rad * 3.6);
                    glow.addColorStop(0, `rgba(254, 243, 199, ${0.9 * twinkle})`);
                    glow.addColorStop(0.4, `rgba(251, 146, 60, ${0.42 * twinkle})`);
                    glow.addColorStop(1, 'rgba(251, 146, 60, 0)');
                    ctx.fillStyle = glow;
                    ctx.beginPath();
                    ctx.arc(sx, sy, rad * 3.6, 0, Math.PI * 2);
                    ctx.fill();

                    const lx = sx - rad * 0.6;
                    const ly = sy - rad * 0.8;
                    const lw = rad * 1.2;
                    const lh = rad * 1.5;
                    const lr = Math.min(rad * 0.35, lw * 0.5, lh * 0.5);
                    ctx.fillStyle = `rgba(255, 237, 213, ${0.92 * twinkle})`;
                    ctx.beginPath();
                    ctx.moveTo(lx + lr, ly);
                    ctx.lineTo(lx + lw - lr, ly);
                    ctx.quadraticCurveTo(lx + lw, ly, lx + lw, ly + lr);
                    ctx.lineTo(lx + lw, ly + lh - lr);
                    ctx.quadraticCurveTo(lx + lw, ly + lh, lx + lw - lr, ly + lh);
                    ctx.lineTo(lx + lr, ly + lh);
                    ctx.quadraticCurveTo(lx, ly + lh, lx, ly + lh - lr);
                    ctx.lineTo(lx, ly + lr);
                    ctx.quadraticCurveTo(lx, ly, lx + lr, ly);
                    ctx.closePath();
                    ctx.fill();
                } else {
                    ctx.fillStyle = `rgba(254, 240, 138, ${0.65 * twinkle})`;
                    ctx.beginPath();
                    ctx.arc(sx, sy, rad, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            // 8. 여명 속을 날아가는 새 실루엣
            ctx.strokeStyle = 'rgba(67, 45, 102, 0.72)';
            ctx.lineCap = 'round';
            birds.forEach((b) => {
                if (!reducedMotion) {
                    b.x += b.speed * dt;
                    if (b.x > 1.08) b.x = -0.08;
                }
                const bx = b.x * width;
                const by = b.y * height + Math.sin(elapsed * 1.4 + b.phase) * 3;
                const wing = Math.sin(elapsed * 5.2 + b.phase) * 3.5 * b.scale;
                const span = 7.5 * b.scale;
                ctx.lineWidth = 1.4 * b.scale;
                ctx.beginPath();
                ctx.moveTo(bx - span, by - wing);
                ctx.quadraticCurveTo(bx - span * 0.45, by - Math.abs(wing) * 0.8 - 2, bx, by);
                ctx.quadraticCurveTo(bx + span * 0.45, by - Math.abs(wing) * 0.8 - 2, bx + span, by - wing);
                ctx.stroke();
            });

            if (!reducedMotion) {
                rafId = window.requestAnimationFrame(renderFrame);
            }
        };

        rafId = window.requestAnimationFrame(renderFrame);
        window.addEventListener('resize', resize);

        return () => {
            window.cancelAnimationFrame(rafId);
            window.removeEventListener('resize', resize);
        };
    }, []);

    const handleSunTap = () => {
        playSunriseChime();
        flareBoostRef.current = 1.0;
        setGreetingIdx((prev) => (showBubble ? (prev + 1) % greetings.length : prev));
        setShowBubble(true);

        if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
        hideTimerRef.current = window.setTimeout(() => {
            setShowBubble(false);
        }, 5200);
    };

    return (
        <div
            aria-hidden="false"
            style={{
                position: 'fixed',
                bottom: 0,
                left: '50%',
                transform: 'translateX(-50%)',
                width: '100%',
                maxWidth: '600px',
                height: 'calc(165px + env(safe-area-inset-bottom, 0px))',
                pointerEvents: 'none',
                zIndex: 35,
                overflow: 'visible',
            }}
        >
            <style>{`
                @keyframes nyBubblePop {
                    0% { opacity: 0; transform: translateY(8px) scale(0.94); }
                    100% { opacity: 1; transform: translateY(0) scale(1); }
                }
                @keyframes nyPillGlow {
                    0%, 100% { box-shadow: 0 4px 14px rgba(245, 158, 11, 0.35); }
                    50% { box-shadow: 0 4px 22px rgba(253, 224, 71, 0.68); }
                }
            `}</style>

            {/* 상단이 부드럽게 투명해지는 3D 일출 캔버스 레이어 */}
            <div
                style={{
                    position: 'absolute',
                    inset: 0,
                    pointerEvents: 'none',
                    WebkitMaskImage:
                        'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0.48) 26%, rgba(0,0,0,0.92) 56%, rgba(0,0,0,1) 100%)',
                    maskImage:
                        'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0.48) 26%, rgba(0,0,0,0.92) 56%, rgba(0,0,0,1) 100%)',
                }}
            >
                <canvas
                    ref={canvasRef}
                    style={{
                        width: '100%',
                        height: '100%',
                        display: 'block',
                    }}
                />
            </div>

            {/* 우측 새해 축복 말풍선 */}
            {showBubble && (
                <div
                    role="status"
                    style={{
                        position: 'absolute',
                        right: '16px',
                        bottom: 'calc(54px + env(safe-area-inset-bottom, 0px))',
                        maxWidth: '240px',
                        background: 'rgba(255, 252, 244, 0.96)',
                        color: '#78350F',
                        border: '1.5px solid #FBBF24',
                        borderRadius: '16px',
                        padding: '9px 13px',
                        fontSize: '12px',
                        fontWeight: 800,
                        lineHeight: 1.45,
                        wordBreak: 'keep-all',
                        boxShadow: '0 10px 26px rgba(120, 53, 15, 0.22)',
                        animation: 'nyBubblePop 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                        pointerEvents: 'none',
                    }}
                >
                    {greetings[greetingIdx]}
                </div>
            )}

            {/* 우측 하단 새해 일출 축복 배지 (좌측 오디오 미니플레이어와 겹치지 않도록 우측 배치) */}
            <button
                type="button"
                onClick={handleSunTap}
                aria-label={`${newYear}년 새해 축복 말씀 보기`}
                title="터치하면 새해 말씀과 빛이 반짝여요 🌅"
                style={{
                    position: 'absolute',
                    right: '14px',
                    bottom: 'calc(14px + env(safe-area-inset-bottom, 0px))',
                    pointerEvents: 'auto',
                    background: 'linear-gradient(135deg, rgba(254, 243, 199, 0.94) 0%, rgba(253, 186, 116, 0.92) 100%)',
                    color: '#78350F',
                    border: '1px solid rgba(251, 191, 36, 0.85)',
                    borderRadius: '999px',
                    padding: '6px 12px',
                    fontSize: '11.5px',
                    fontWeight: 900,
                    letterSpacing: '-0.2px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                    cursor: 'pointer',
                    backdropFilter: 'blur(6px)',
                    animation: 'nyPillGlow 2.8s ease-in-out infinite',
                }}
            >
                <span>🌅</span>
                <span>{newYear} 새해</span>
            </button>
        </div>
    );
}
