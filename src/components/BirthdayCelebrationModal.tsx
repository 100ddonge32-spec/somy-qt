"use client";

import React, { useEffect, useMemo, useState } from "react";
import { getKstTodayString, getLunarDateInfo } from "@/lib/lunar";

export interface BirthdayWish {
    id: number | string;
    sender_id: string;
    sender_name: string;
    sender_avatar?: string | null;
    recipient_id: string | null;
    recipient_name: string;
    birth_date: string;
    is_lunar?: boolean;
    message: string;
    created_at: string;
}

interface BirthdayCelebrationModalProps {
    isOpen: boolean;
    onClose: () => void;
    onHideToday: () => void;
    birthdayMembers: any[];
    churchId: string;
    user: any;
    senderName: string;
    senderAvatar?: string | null;
    isAdmin: boolean;
    defaultAvatar: string;
}

const PRESET_MESSAGES = [
    "🎂 생일 진심으로 축하해요!",
    "🙏 주님의 은혜 가득한 한 해 되세요!",
    "💐 늘 건강하고 평안하시길 기도합니다!",
];

export default function BirthdayCelebrationModal({
    isOpen,
    onClose,
    onHideToday,
    birthdayMembers,
    churchId,
    user,
    senderName,
    senderAvatar,
    isAdmin,
    defaultAvatar,
}: BirthdayCelebrationModalProps) {
    const [selectedRecipientId, setSelectedRecipientId] = useState<string>("");
    const [messageInput, setMessageInput] = useState<string>("");
    const [wishes, setWishes] = useState<BirthdayWish[]>([]);
    const [isLoadingWishes, setIsLoadingWishes] = useState(false);
    const [isSending, setIsSending] = useState(false);
    const [deletingId, setDeletingId] = useState<string | number | null>(null);

    const todayStr = useMemo(() => getKstTodayString(), [isOpen]);
    const lunarInfo = useMemo(() => getLunarDateInfo(), [isOpen]);

    // 생일 주인공 기본 선택
    useEffect(() => {
        if (!isOpen) return;
        if (birthdayMembers.length > 0) {
            const exists = birthdayMembers.some((m) => m.id === selectedRecipientId);
            if (!exists) {
                setSelectedRecipientId(birthdayMembers[0].id);
            }
        } else if (user?.id) {
            setSelectedRecipientId(user.id);
        }
    }, [isOpen, birthdayMembers, selectedRecipientId, user?.id]);

    const loadWishes = async () => {
        if (!churchId || churchId === "somy-main") return;
        setIsLoadingWishes(true);
        try {
            const res = await fetch(
                `/api/birthday-wishes?church_id=${encodeURIComponent(churchId)}&date=${encodeURIComponent(todayStr)}&t=${Date.now()}`,
                { cache: "no-store" }
            );
            if (res.ok) {
                const data = await res.json();
                setWishes(Array.isArray(data?.wishes) ? data.wishes : []);
            }
        } catch (err) {
            console.error("[BirthdayModal] Failed to load wishes:", err);
        } finally {
            setIsLoadingWishes(false);
        }
    };

    useEffect(() => {
        if (isOpen) {
            loadWishes();
        }
    }, [isOpen, churchId, todayStr]);

    if (!isOpen) return null;

    const selectedRecipient =
        birthdayMembers.find((m) => m.id === selectedRecipientId) || birthdayMembers[0] || null;

    const hasLunarBirthday = birthdayMembers.some((m) => Boolean(m?.is_birthdate_lunar));

    const handleSendWish = async () => {
        const trimmed = messageInput.trim();
        if (!trimmed || isSending) return;
        const targetId = selectedRecipient?.id || user?.id;
        if (!targetId) return;

        setIsSending(true);
        try {
            const res = await fetch("/api/birthday-wishes", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    church_id: churchId,
                    sender_id: user?.id || "anonymous",
                    sender_name: senderName || "성도",
                    sender_avatar: senderAvatar || null,
                    recipient_id: targetId,
                    recipient_name: selectedRecipient?.full_name || senderName || "성도",
                    is_lunar: Boolean(selectedRecipient?.is_birthdate_lunar),
                    message: trimmed,
                    birth_date: todayStr,
                }),
            });
            const data = await res.json();
            if (res.ok && data?.wish) {
                setWishes((prev) => {
                    if (prev.some((w) => String(w.id) === String(data.wish.id))) return prev;
                    return [data.wish, ...prev];
                });
                setMessageInput("");
            } else {
                alert(data?.error || "축하 메시지 전송에 실패했습니다.");
            }
        } catch (err: any) {
            alert(`전송 중 오류가 발생했습니다: ${err?.message || "네트워크 오류"}`);
        } finally {
            setIsSending(false);
        }
    };

    const handleDeleteWish = async (wishId: string | number) => {
        if (deletingId !== null) return;
        if (!confirm("이 축하 메시지를 삭제하시겠습니까?")) return;
        setDeletingId(wishId);
        try {
            const res = await fetch("/api/birthday-wishes", {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    id: wishId,
                    requester_id: user?.id,
                    church_id: churchId,
                }),
            });
            if (res.ok) {
                setWishes((prev) => prev.filter((w) => String(w.id) !== String(wishId)));
            } else {
                const err = await res.json();
                alert(err?.error || "삭제할 수 없습니다.");
            }
        } catch {
            alert("삭제 중 오류가 발생했습니다.");
        } finally {
            setDeletingId(null);
        }
    };

    const formatWishTime = (iso: string) => {
        try {
            return new Intl.DateTimeFormat("ko-KR", {
                timeZone: "Asia/Seoul",
                hour: "numeric",
                minute: "2-digit",
                hour12: true,
            }).format(new Date(iso));
        } catch {
            return "";
        }
    };

    return (
        <div
            onClick={onClose}
            style={{
                position: "fixed",
                inset: 0,
                background: "rgba(0,0,0,0.6)",
                backdropFilter: "blur(8px)",
                zIndex: 5000,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "16px",
            }}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                style={{
                    background: "white",
                    width: "100%",
                    maxWidth: "380px",
                    maxHeight: "90vh",
                    overflowY: "auto",
                    borderRadius: "28px",
                    padding: "24px 20px",
                    textAlign: "center",
                    boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
                    position: "relative",
                    animation: "scale-up 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
                }}
            >
                <div style={{ position: "absolute", top: "-16px", right: "-12px", fontSize: "54px", opacity: 0.1, pointerEvents: "none" }}>
                    🎈
                </div>
                <div style={{ position: "absolute", bottom: "-16px", left: "-12px", fontSize: "54px", opacity: 0.1, pointerEvents: "none" }}>
                    🎁
                </div>

                <button
                    onClick={onClose}
                    aria-label="닫기"
                    style={{
                        position: "absolute",
                        top: "14px",
                        right: "14px",
                        width: "30px",
                        height: "30px",
                        borderRadius: "50%",
                        border: "none",
                        background: "#F5F5F3",
                        color: "#777",
                        fontSize: "15px",
                        fontWeight: 700,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                    }}
                >
                    ×
                </button>

                <div style={{ fontSize: "42px", marginBottom: "8px", animation: "bounce 2s infinite" }}>🎂</div>
                <h2 style={{ fontSize: "20px", fontWeight: 900, color: "#333", margin: "0 0 6px 0" }}>
                    생일을 축하합니다!
                </h2>

                {birthdayMembers.length > 0 ? (
                    <>
                        <p style={{ fontSize: "14px", color: "#666", lineHeight: 1.55, margin: "0 0 14px 0", wordBreak: "keep-all" }}>
                            오늘 우리 교회에{" "}
                            <span style={{ color: "#C59B27", fontWeight: 900 }}>
                                {birthdayMembers
                                    .map((m) => (m.is_birthdate_lunar ? `${m.full_name}(음력)` : m.full_name))
                                    .join(", ")}
                            </span>{" "}
                            성도님의 기쁜 생일이 찾아왔어요! ✨
                        </p>
                        {hasLunarBirthday && lunarInfo && !lunarInfo.isLeap && (
                            <div style={{ fontSize: "11px", color: "#9E7B31", background: "#FFF9E6", display: "inline-block", padding: "3px 10px", borderRadius: "999px", fontWeight: 700, marginBottom: "14px", border: "1px solid #F3E3B3" }}>
                                🌙 오늘 음력 {lunarInfo.month}월 {lunarInfo.day}일
                            </div>
                        )}

                        <div style={{ display: "flex", justifyContent: "center", gap: "10px", marginBottom: "16px", flexWrap: "wrap" }}>
                            {birthdayMembers.map((m) => {
                                const isSelected = selectedRecipient?.id === m.id;
                                return (
                                    <button
                                        key={m.id}
                                        type="button"
                                        onClick={() => setSelectedRecipientId(m.id)}
                                        style={{
                                            display: "flex",
                                            flexDirection: "column",
                                            alignItems: "center",
                                            gap: "4px",
                                            background: "none",
                                            border: "none",
                                            cursor: birthdayMembers.length > 1 ? "pointer" : "default",
                                            padding: "2px",
                                        }}
                                    >
                                        <div
                                            style={{
                                                width: "54px",
                                                height: "54px",
                                                borderRadius: "50%",
                                                border: isSelected ? "3px solid #D4AF37" : "2px solid #EEE",
                                                padding: "2px",
                                                background: "white",
                                                boxShadow: isSelected ? "0 4px 12px rgba(212, 175, 55, 0.28)" : "none",
                                                position: "relative",
                                            }}
                                        >
                                            <img
                                                src={m.avatar_url || defaultAvatar}
                                                alt={m.full_name}
                                                style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }}
                                            />
                                            {m.is_birthdate_lunar && (
                                                <span
                                                    title="음력 생일"
                                                    style={{
                                                        position: "absolute",
                                                        bottom: "-2px",
                                                        right: "-4px",
                                                        background: "#FFF4D6",
                                                        border: "1px solid #E5C158",
                                                        borderRadius: "999px",
                                                        fontSize: "9px",
                                                        padding: "1px 4px",
                                                        fontWeight: 800,
                                                        color: "#9A7418",
                                                    }}
                                                >
                                                    음력
                                                </span>
                                            )}
                                        </div>
                                        {birthdayMembers.length > 1 && (
                                            <span
                                                style={{
                                                    fontSize: "11px",
                                                    fontWeight: isSelected ? 800 : 600,
                                                    color: isSelected ? "#B08C2E" : "#777",
                                                }}
                                            >
                                                {m.full_name}
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </>
                ) : (
                    <p style={{ fontSize: "13.5px", color: "#666", lineHeight: 1.5, margin: "0 0 14px 0" }}>
                        오늘 도착한 생일 축하 메시지를 확인해보세요! 🎉
                    </p>
                )}

                {/* 축하 메시지 작성 영역 */}
                {(selectedRecipient || user?.id) && (
                    <div
                        style={{
                            background: "#FDFBF5",
                            border: "1px solid #EFE6CE",
                            borderRadius: "18px",
                            padding: "14px",
                            textAlign: "left",
                            marginBottom: "14px",
                        }}
                    >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                            <span style={{ fontSize: "12.5px", fontWeight: 800, color: "#8C6A1D" }}>
                                💌 {selectedRecipient ? `${selectedRecipient.full_name} 성도님께` : "생일 축하"} 메시지 남기기
                            </span>
                            {birthdayMembers.length > 1 && (
                                <span style={{ fontSize: "10.5px", color: "#999" }}>프로필을 눌러 선택</span>
                            )}
                        </div>

                        <div style={{ display: "flex", flexWrap: "wrap", gap: "5px", marginBottom: "8px" }}>
                            {PRESET_MESSAGES.map((preset) => (
                                <button
                                    key={preset}
                                    type="button"
                                    onClick={() => setMessageInput(preset)}
                                    style={{
                                        background: "white",
                                        border: "1px solid #EAE0C8",
                                        borderRadius: "999px",
                                        padding: "4px 9px",
                                        fontSize: "11px",
                                        color: "#66552E",
                                        fontWeight: 600,
                                        cursor: "pointer",
                                    }}
                                >
                                    {preset}
                                </button>
                            ))}
                        </div>

                        <div style={{ display: "flex", gap: "6px", alignItems: "stretch" }}>
                            <input
                                type="text"
                                value={messageInput}
                                maxLength={300}
                                onChange={(e) => setMessageInput(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                                        e.preventDefault();
                                        handleSendWish();
                                    }
                                }}
                                placeholder="따뜻한 축하 한마디를 남겨보세요..."
                                style={{
                                    flex: 1,
                                    minWidth: 0,
                                    padding: "10px 12px",
                                    borderRadius: "12px",
                                    border: "1px solid #E5DCC5",
                                    background: "white",
                                    fontSize: "13px",
                                    outline: "none",
                                    color: "#333",
                                }}
                            />
                            <button
                                type="button"
                                onClick={handleSendWish}
                                disabled={isSending || !messageInput.trim()}
                                style={{
                                    padding: "0 14px",
                                    borderRadius: "12px",
                                    border: "none",
                                    background: messageInput.trim() && !isSending ? "#D4AF37" : "#E0DCD1",
                                    color: "white",
                                    fontSize: "13px",
                                    fontWeight: 800,
                                    cursor: messageInput.trim() && !isSending ? "pointer" : "default",
                                    whiteSpace: "nowrap",
                                }}
                            >
                                {isSending ? "전송중" : "보내기"}
                            </button>
                        </div>
                    </div>
                )}

                {/* 오늘 도착한 축하 메시지 목록 */}
                <div
                    style={{
                        background: "#FAFAFA",
                        border: "1px solid #F0F0F0",
                        borderRadius: "16px",
                        padding: "12px",
                        textAlign: "left",
                        marginBottom: "16px",
                    }}
                >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                        <span style={{ fontSize: "12px", fontWeight: 800, color: "#555" }}>
                            🎉 오늘의 축하 메시지 ({wishes.length})
                        </span>
                        <button
                            type="button"
                            onClick={loadWishes}
                            style={{ background: "none", border: "none", fontSize: "11px", color: "#999", cursor: "pointer", padding: 0 }}
                        >
                            새로고침
                        </button>
                    </div>

                    {isLoadingWishes ? (
                        <div style={{ fontSize: "12px", color: "#999", textAlign: "center", padding: "14px 0" }}>
                            축하 메시지를 불러오는 중...
                        </div>
                    ) : wishes.length === 0 ? (
                        <div style={{ fontSize: "12px", color: "#999", textAlign: "center", padding: "12px 0" }}>
                            첫 번째 축하 메시지의 주인공이 되어주세요! ✨
                        </div>
                    ) : (
                        <div style={{ display: "flex", flexDirection: "column", gap: "8px", maxHeight: "170px", overflowY: "auto" }}>
                            {wishes.map((w) => {
                                const canDelete = Boolean(isAdmin || (user?.id && w.sender_id === user.id));
                                return (
                                    <div
                                        key={w.id}
                                        style={{
                                            background: "white",
                                            border: "1px solid #F0ECE1",
                                            borderRadius: "12px",
                                            padding: "9px 11px",
                                            display: "flex",
                                            flexDirection: "column",
                                            gap: "4px",
                                        }}
                                    >
                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "6px" }}>
                                            <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
                                                <span style={{ fontSize: "12px", fontWeight: 800, color: "#333" }}>
                                                    {w.sender_name}
                                                </span>
                                                {w.recipient_name && birthdayMembers.length > 1 && (
                                                    <span style={{ fontSize: "10px", background: "#FFF6DB", color: "#9A7418", padding: "1px 6px", borderRadius: "999px", fontWeight: 700 }}>
                                                        → {w.recipient_name}님
                                                    </span>
                                                )}
                                                <span style={{ fontSize: "10.5px", color: "#AAA" }}>{formatWishTime(w.created_at)}</span>
                                            </div>
                                            {canDelete && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleDeleteWish(w.id)}
                                                    disabled={String(deletingId) === String(w.id)}
                                                    style={{
                                                        background: "none",
                                                        border: "none",
                                                        color: "#BBB",
                                                        fontSize: "11px",
                                                        cursor: "pointer",
                                                        padding: 0,
                                                    }}
                                                >
                                                    삭제
                                                </button>
                                            )}
                                        </div>
                                        <div style={{ fontSize: "13px", color: "#444", lineHeight: 1.45, wordBreak: "break-word" }}>
                                            {w.message}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                <button
                    onClick={onClose}
                    style={{
                        width: "100%",
                        padding: "14px",
                        background: "linear-gradient(135deg, #333 0%, #000 100%)",
                        color: "white",
                        border: "none",
                        borderRadius: "16px",
                        fontSize: "15px",
                        fontWeight: 800,
                        cursor: "pointer",
                        boxShadow: "0 8px 15px rgba(0,0,0,0.18)",
                    }}
                >
                    축하하며 닫기
                </button>

                <button
                    onClick={onHideToday}
                    style={{
                        marginTop: "12px",
                        background: "none",
                        border: "none",
                        color: "#999",
                        fontSize: "12.5px",
                        textDecoration: "underline",
                        cursor: "pointer",
                        fontWeight: 500,
                    }}
                >
                    오늘 하루 안보기
                </button>
            </div>
        </div>
    );
}
