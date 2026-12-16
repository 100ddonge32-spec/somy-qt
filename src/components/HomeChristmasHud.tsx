'use client';

import { useEffect, useRef, useState } from 'react';

const CHRISTMAS_GREETINGS = [
    '🎄 메리 크리스마스! 아기 예수님의 평강이 가득하시길 축복해요 ✨',
    '🌟 지극히 높은 곳에서는 하나님께 영광이요 땅에서는 평화로다 (눅 2:14)',
    '❄️ 오늘도 소미와 함께 따뜻한 말씀의 은혜를 나누세요 🙏',
    '🎁 주님의 사랑 안에서 기쁨과 감사가 넘치는 연말 되세요 💛',
];

function playChristmasBellChime() {
    if (typeof window === 'undefined') return;
    try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        if (ctx.state === 'suspended') {
            ctx.resume().catch(() => {});
        }
        // 맑고 영롱한 크리스마스 벨 화음 (C6 - E6 - G6 - C7)
        const notes = [1046.5, 1318.51, 1567.98, 2093.0];
        notes.forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const overtone = ctx.createOscillator();
            const gain = ctx.createGain();
            const t0 = ctx.currentTime + idx * 0.11;

            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, t0);
            overtone.type = 'triangle';
            overtone.frequency.setValueAtTime(freq * 2, t0);

            const overGain = ctx.createGain();
            overGain.gain.setValueAtTime(0.18, t0);

            gain.gain.setValueAtTime(0.0001, t0);
            gain.gain.exponentialRampToValueAtTime(0.085, t0 + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.85);

            osc.connect(gain);
            overtone.connect(overGain);
            overGain.connect(gain);
            gain.connect(ctx.destination);

            osc.start(t0);
            overtone.start(t0);
            osc.stop(t0 + 0.9);
            overtone.stop(t0 + 0.9);
        });
        window.setTimeout(() => {
            ctx.close().catch(() => {});
        }, 1600);
    } catch {
        // 오디오 차단 환경에서는 무음으로 안전 통과
    }
}

/**
 * 소미앱 홈 화면 하단에 HUD처럼 고정되는 눈 쌓인 작은 도로 + 좌측 미니 크리스마스 트리
 * (도로 영역은 pointer-events: none, 좌측 트리만 터치 가능)
 */
export default function HomeChristmasHud() {
    const [greetingIdx, setGreetingIdx] = useState(0);
    const [showBubble, setShowBubble] = useState(false);
    const [sparkling, setSparkling] = useState(false);
    const hideTimerRef = useRef<number | null>(null);
    const sparkleTimerRef = useRef<number | null>(null);

    useEffect(() => {
        return () => {
            if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
            if (sparkleTimerRef.current) window.clearTimeout(sparkleTimerRef.current);
        };
    }, []);

    const handleTreeTap = () => {
        playChristmasBellChime();
        setGreetingIdx((prev) => (showBubble ? (prev + 1) % CHRISTMAS_GREETINGS.length : prev));
        setShowBubble(true);
        setSparkling(true);

        if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
        hideTimerRef.current = window.setTimeout(() => {
            setShowBubble(false);
        }, 4800);

        if (sparkleTimerRef.current) window.clearTimeout(sparkleTimerRef.current);
        sparkleTimerRef.current = window.setTimeout(() => {
            setSparkling(false);
        }, 900);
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
                height: 'calc(96px + env(safe-area-inset-bottom, 0px))',
                pointerEvents: 'none',
                zIndex: 35,
                overflow: 'visible',
            }}
        >
            <style>{`
                @keyframes hudTwinkleA {
                    0%, 100% { opacity: 1; transform: scale(1); }
                    50% { opacity: 0.45; transform: scale(0.85); }
                }
                @keyframes hudTwinkleB {
                    0%, 100% { opacity: 0.5; transform: scale(0.88); }
                    50% { opacity: 1; transform: scale(1.14); }
                }
                @keyframes hudStarGlow {
                    0%, 100% { filter: drop-shadow(0 0 3px rgba(251, 191, 36, 0.85)); transform: scale(1); }
                    50% { filter: drop-shadow(0 0 7px rgba(253, 224, 71, 1)); transform: scale(1.08); }
                }
                @keyframes hudBubblePop {
                    0% { opacity: 0; transform: translateY(8px) scale(0.92); }
                    100% { opacity: 1; transform: translateY(0) scale(1); }
                }
                .hud-bulb-a { animation: hudTwinkleA 1.8s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
                .hud-bulb-b { animation: hudTwinkleB 2.1s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
                .hud-star { animation: hudStarGlow 2.4s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
            `}</style>

            {/* 하단 상단부 자연스러운 페이드 */}
            <div
                style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    bottom: 0,
                    height: 'calc(54px + env(safe-area-inset-bottom, 0px))',
                    pointerEvents: 'none',
                }}
            >
                {/* 눈 쌓인 작은 겨울 도로 SVG */}
                <svg
                    viewBox="0 0 600 60"
                    preserveAspectRatio="none"
                    style={{
                        width: '100%',
                        height: '100%',
                        display: 'block',
                    }}
                >
                    <defs>
                        <linearGradient id="snowRoadFade" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="rgba(255,255,255,0)" />
                            <stop offset="35%" stopColor="rgba(241,245,249,0.72)" />
                            <stop offset="100%" stopColor="rgba(226,232,240,0.94)" />
                        </linearGradient>
                        <linearGradient id="cobbleRoadGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#94a3b8" />
                            <stop offset="50%" stopColor="#64748b" />
                            <stop offset="100%" stopColor="#475569" />
                        </linearGradient>
                        <radialGradient id="lampPoolGlow" cx="50%" cy="50%" r="50%">
                            <stop offset="0%" stopColor="rgba(253, 224, 71, 0.55)" />
                            <stop offset="100%" stopColor="rgba(253, 224, 71, 0)" />
                        </radialGradient>
                    </defs>

                    {/* 뒤쪽 부드러운 눈 언덕 실루엣 */}
                    <path
                        d="M0,26 Q90,14 190,24 T380,22 T540,20 L600,24 L600,60 L0,60 Z"
                        fill="url(#snowRoadFade)"
                    />

                    {/* 눈 쌓인 작은 도로 본체 */}
                    <path
                        d="M0,33 Q150,28 310,33 T600,31 L600,56 Q440,59 290,56 T0,57 Z"
                        fill="url(#cobbleRoadGrad)"
                        opacity="0.86"
                    />

                    {/* 도로 중앙 포근한 발자국/돌길 눈 점선 */}
                    <g fill="#e2e8f0" opacity="0.58">
                        <ellipse cx="45" cy="45" rx="16" ry="2.2" />
                        <ellipse cx="115" cy="43" rx="18" ry="2.2" />
                        <ellipse cx="192" cy="45" rx="15" ry="2.2" />
                        <ellipse cx="272" cy="44" rx="19" ry="2.2" />
                        <ellipse cx="356" cy="45" rx="17" ry="2.2" />
                        <ellipse cx="438" cy="44" rx="18" ry="2.2" />
                        <ellipse cx="520" cy="45" rx="16" ry="2.2" />
                    </g>

                    {/* 도로 위/아래 가장자리 두툼하게 쌓인 눈 */}
                    <path
                        d="M0,33 Q75,27 160,32 Q250,36 340,31 Q470,27 600,32 L600,36 Q470,32 340,36 Q240,40 155,36 Q75,32 0,37 Z"
                        fill="#ffffff"
                    />
                    <path
                        d="M0,53 Q120,49 260,54 Q410,58 600,52 L600,60 L0,60 Z"
                        fill="#f8fafc"
                    />

                    {/* 우측 가로등 아래 따뜻한 금빛 눈 반사 */}
                    <ellipse cx="516" cy="42" rx="46" ry="11" fill="url(#lampPoolGlow)" />
                </svg>
            </div>

            {/* 우측 트리 좌측 상단 말풍선 (스크롤 ↑ 버튼과도 겹치지 않는 위치) */}
            {showBubble && (
                <div
                    role="status"
                    style={{
                        position: 'absolute',
                        right: '104px',
                        bottom: 'calc(46px + env(safe-area-inset-bottom, 0px))',
                        maxWidth: '215px',
                        background: 'rgba(255, 253, 247, 0.97)',
                        color: '#78350F',
                        border: '1.5px solid #FCD34D',
                        borderRadius: '16px',
                        padding: '8px 12px',
                        fontSize: '12px',
                        fontWeight: 800,
                        lineHeight: 1.45,
                        wordBreak: 'keep-all',
                        boxShadow: '0 8px 24px rgba(120, 53, 15, 0.18)',
                        animation: 'hudBubblePop 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                        pointerEvents: 'none',
                    }}
                >
                    {CHRISTMAS_GREETINGS[greetingIdx]}
                    {/* 우측 트리를 향하는 말풍선 꼬리 */}
                    <div
                        style={{
                            position: 'absolute',
                            right: '-7px',
                            bottom: '16px',
                            width: '12px',
                            height: '12px',
                            background: 'rgba(255, 253, 247, 0.97)',
                            borderTop: '1.5px solid #FCD34D',
                            borderRight: '1.5px solid #FCD34D',
                            transform: 'rotate(45deg)',
                        }}
                    />
                </div>
            )}

            {/* 우측 눈 쌓인 길 위의 작은 크리스마스 트리 + 가로등 + 선물상자 (클릭 가능) */}
            <button
                type="button"
                onClick={handleTreeTap}
                aria-label="작은 크리스마스 트리 누르기"
                title="트리를 터치해 성탄 인사 듣기 🔔"
                style={{
                    position: 'absolute',
                    right: '10px',
                    bottom: 'calc(14px + env(safe-area-inset-bottom, 0px))',
                    width: '96px',
                    height: '78px',
                    padding: 0,
                    border: 'none',
                    background: 'transparent',
                    cursor: 'pointer',
                    pointerEvents: 'auto',
                    WebkitTapHighlightColor: 'transparent',
                    transform: sparkling ? 'scale(1.07)' : 'scale(1)',
                    transition: 'transform 0.22s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                }}
            >
                <svg viewBox="0 0 110 92" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
                    {/* 바닥 그림자 */}
                    <ellipse cx="60" cy="83" rx="26" ry="5" fill="rgba(51, 65, 85, 0.26)" />

                    {/* 트리 옆 작은 겨울 가로등 (왼쪽 배치) */}
                    <g transform="translate(8, 28)">
                        <rect x="4" y="14" width="3" height="40" rx="1.5" fill="#334155" />
                        <rect x="2" y="51" width="7" height="4" rx="1.5" fill="#1e293b" />
                        <circle cx="5.5" cy="11" r="10" fill="rgba(253, 224, 71, 0.32)" className="hud-bulb-b" />
                        <polygon points="1,15 10,15 8.5,8 2.5,8" fill="#fef08a" stroke="#475569" strokeWidth="1.2" />
                        <path d="M0,8 L11,8 L5.5,3 Z" fill="#1e293b" />
                        <path d="M1,6 Q5.5,2 10,6 Z" fill="#ffffff" />
                    </g>

                    <g transform="translate(18, 0)">
                    {/* 트리 화분 & 기둥 */}
                    <rect x="38" y="70" width="8" height="10" fill="#5c3a21" />
                    <polygon points="33,77 51,77 49,84 35,84" fill="#b91c1c" />
                    <rect x="32" y="75" width="20" height="3" rx="1.5" fill="#fbbf24" />

                    {/* 3단 풍성한 전나무 + 소복한 눈 */}
                    <polygon points="42,34 15,72 69,72" fill="#14532d" />
                    <path d="M42,34 L27,54 Q34,57 42,52 Q50,57 57,54 Z" fill="#ffffff" opacity="0.72" />

                    <polygon points="42,20 20,54 64,54" fill="#166534" />
                    <path d="M42,20 L30,36 Q36,39 42,35 Q48,39 54,36 Z" fill="#ffffff" opacity="0.78" />

                    <polygon points="42,9 26,35 58,35" fill="#15803d" />
                    <path d="M42,9 L34,21 Q38,24 42,20 Q46,24 50,21 Z" fill="#ffffff" opacity="0.88" />

                    {/* 꼬마전구 & 오너먼트 */}
                    <circle cx="35" cy="27" r="2.2" fill="#fde047" className="hud-bulb-a" />
                    <circle cx="48" cy="29" r="2.2" fill="#ef4444" className="hud-bulb-b" />
                    <circle cx="31" cy="43" r="2.4" fill="#ef4444" className="hud-bulb-b" />
                    <circle cx="42" cy="40" r="2.3" fill="#fef08a" className="hud-bulb-a" />
                    <circle cx="52" cy="45" r="2.4" fill="#38bdf8" className="hud-bulb-a" />
                    <circle cx="26" cy="62" r="2.6" fill="#fde047" className="hud-bulb-a" />
                    <circle cx="38" cy="58" r="2.5" fill="#ef4444" className="hud-bulb-b" />
                    <circle cx="49" cy="61" r="2.5" fill="#fef08a" className="hud-bulb-b" />
                    <circle cx="58" cy="64" r="2.5" fill="#f97316" className="hud-bulb-a" />

                    {/* 최상단 베들레헴 황금 별 */}
                    <polygon
                        className="hud-star"
                        points="42,0 44.3,5.2 49.8,5.6 45.6,9.2 46.9,14.6 42,11.7 37.1,14.6 38.4,9.2 34.2,5.6 39.7,5.2"
                        fill="#fbbf24"
                        stroke="#fef08a"
                        strokeWidth="0.7"
                    />

                    {/* 트리 아래 작은 선물 상자 2개 */}
                    <g transform="translate(18, 72)">
                        <rect x="0" y="2" width="11" height="9" rx="1.5" fill="#dc2626" />
                        <rect x="4.5" y="2" width="2" height="9" fill="#fde047" />
                        <rect x="0" y="5.5" width="11" height="2" fill="#fde047" />
                    </g>
                    <g transform="translate(53, 73)">
                        <rect x="0" y="1" width="10" height="8" rx="1.5" fill="#0284c7" />
                        <rect x="4" y="1" width="2" height="8" fill="#fef3c7" />
                        <rect x="0" y="4" width="10" height="2" fill="#fef3c7" />
                    </g>
                    </g>
                </svg>
            </button>
        </div>
    );
}
