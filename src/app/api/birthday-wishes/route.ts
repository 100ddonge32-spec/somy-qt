import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import webpush from '@/lib/webpush';
import { getKstTodayString } from '@/lib/lunar';

export const dynamic = 'force-dynamic';

const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
);

const normalizeId = (id: string | null | undefined) => {
    if (!id) return 'jesus-in';
    const s = id.toLowerCase().trim();
    if (s === '예수인교회' || s === 'jesus-in' || s === '예수인') return 'jesus-in';
    return s;
};

const getChurchIdsForQuery = (churchId: string) => {
    const norm = normalizeId(churchId);
    return norm === 'jesus-in' ? ['jesus-in', '예수인교회', '예수인'] : [churchId];
};

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function parseWishRow(row: any) {
    let payload: any = {};
    try {
        payload = typeof row.details === 'string' ? JSON.parse(row.details) : (row.details || {});
    } catch {
        payload = { message: String(row.details || '') };
    }
    return {
        id: row.id,
        sender_id: row.user_id,
        sender_name: row.user_name || '성도',
        sender_avatar: payload.sender_avatar || null,
        recipient_id: payload.recipient_id || null,
        recipient_name: payload.recipient_name || '',
        birth_date: payload.birth_date || '',
        is_lunar: Boolean(payload.is_lunar),
        message: payload.message || '',
        created_at: row.created_at,
    };
}

// 오늘 생일자들에게 도착한 축하 메시지 목록 조회
export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const churchId = searchParams.get('church_id') || 'jesus-in';
        if (churchId === 'somy-main') {
            return NextResponse.json({ wishes: [] });
        }

        const targetDate = searchParams.get('date') || getKstTodayString();
        const recipientId = searchParams.get('recipient_id');
        const cids = getChurchIdsForQuery(churchId);

        // 최근 7일 내 축하 로그 조회 후 targetDate 기준 필터링
        const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
        const { data, error } = await supabaseAdmin
            .from('activity_logs')
            .select('*')
            .eq('activity_type', 'BIRTHDAY_WISH')
            .in('church_id', cids)
            .gte('created_at', sevenDaysAgo)
            .order('created_at', { ascending: false })
            .limit(200);

        if (error) throw error;

        const wishes = (data || [])
            .map(parseWishRow)
            .filter((w) => {
                if (!w.message) return false;
                if (targetDate && w.birth_date !== targetDate) return false;
                if (recipientId && w.recipient_id !== recipientId) return false;
                return true;
            });

        return NextResponse.json({ wishes, date: targetDate });
    } catch (err: any) {
        console.error('[BirthdayWishes GET Error]', err);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}

// 생일 축하 메시지 등록 + 수신자 알림/푸시 발송
export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const {
            church_id,
            sender_id,
            sender_name,
            sender_avatar,
            recipient_id,
            recipient_name,
            is_lunar,
            message,
            birth_date,
        } = body;

        const cid = normalizeId(church_id);
        if (cid === 'somy-main') {
            return NextResponse.json({ error: '메인 화면에서는 지원되지 않습니다.' }, { status: 400 });
        }

        const trimmedMsg = String(message || '').trim().slice(0, 300);
        if (!trimmedMsg) {
            return NextResponse.json({ error: '축하 메시지를 입력해주세요.' }, { status: 400 });
        }
        if (!recipient_id) {
            return NextResponse.json({ error: '생일 주인공을 선택해주세요.' }, { status: 400 });
        }

        // 발신자/수신자 성함 보정
        let resolvedSenderName = String(sender_name || '').trim();
        let resolvedSenderAvatar = sender_avatar || null;
        if (sender_id && UUID_REGEX.test(sender_id) && (!resolvedSenderName || resolvedSenderName === '성도' || /^[0-9]+$/.test(resolvedSenderName))) {
            const { data: sp } = await supabaseAdmin
                .from('profiles')
                .select('full_name, avatar_url')
                .eq('id', sender_id)
                .maybeSingle();
            if (sp?.full_name) resolvedSenderName = sp.full_name;
            if (!resolvedSenderAvatar && sp?.avatar_url) resolvedSenderAvatar = sp.avatar_url;
        }
        if (!resolvedSenderName) resolvedSenderName = '함께 축하하는 성도';

        let resolvedRecipientName = String(recipient_name || '').trim();
        if (UUID_REGEX.test(recipient_id) && !resolvedRecipientName) {
            const { data: rp } = await supabaseAdmin
                .from('profiles')
                .select('full_name')
                .eq('id', recipient_id)
                .maybeSingle();
            if (rp?.full_name) resolvedRecipientName = rp.full_name;
        }

        const targetDate = birth_date || getKstTodayString();

        // 중복 클릭 방지 (10초 이내 동일 발신자+수신자+메시지)
        const tenSecondsAgo = new Date(Date.now() - 10 * 1000).toISOString();
        const { data: recentDup } = await supabaseAdmin
            .from('activity_logs')
            .select('*')
            .eq('activity_type', 'BIRTHDAY_WISH')
            .eq('user_id', sender_id || 'anonymous')
            .gte('created_at', tenSecondsAgo)
            .limit(10);

        if (recentDup && recentDup.length > 0) {
            const dup = recentDup.map(parseWishRow).find(
                (w) => w.recipient_id === recipient_id && w.message === trimmedMsg && w.birth_date === targetDate
            );
            if (dup) {
                return NextResponse.json({ wish: dup, duplicated: true });
            }
        }

        const detailsObj = {
            recipient_id,
            recipient_name: resolvedRecipientName || '성도',
            birth_date: targetDate,
            is_lunar: Boolean(is_lunar),
            message: trimmedMsg,
            sender_avatar: resolvedSenderAvatar,
        };

        const { data: inserted, error: insertError } = await supabaseAdmin
            .from('activity_logs')
            .insert([{
                user_id: sender_id || 'anonymous',
                user_name: resolvedSenderName,
                activity_type: 'BIRTHDAY_WISH',
                church_id: cid,
                details: JSON.stringify(detailsObj),
            }])
            .select()
            .single();

        if (insertError) throw insertError;

        // 생일 주인공 본인에게 인앱 알림 + 웹 푸시 발송 (본인이 본인에게 보낸 경우 제외)
        if (UUID_REGEX.test(recipient_id) && recipient_id !== sender_id) {
            try {
                await supabaseAdmin.from('notifications').insert([{
                    user_id: recipient_id,
                    actor_name: resolvedSenderName,
                    type: 'birthday_wish',
                    post_id: inserted.id,
                    is_read: false,
                }]);

                const { data: subs } = await supabaseAdmin
                    .from('push_subscriptions')
                    .select('subscription')
                    .eq('user_id', recipient_id);

                if (subs && subs.length > 0) {
                    const payload = JSON.stringify({
                        title: '🎂 생일 축하 메시지가 도착했어요!',
                        body: `${resolvedSenderName}님: "${trimmedMsg.slice(0, 80)}"`,
                        url: '/?birthday=1',
                        userId: recipient_id,
                    });
                    await Promise.allSettled(
                        subs.map((s) => webpush.sendNotification(s.subscription, payload).catch(() => {}))
                    );
                }
            } catch (notiErr) {
                console.error('[BirthdayWishes Notification Error]', notiErr);
            }
        }

        return NextResponse.json({ wish: parseWishRow(inserted) });
    } catch (err: any) {
        console.error('[BirthdayWishes POST Error]', err);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}

// 본인이 남긴 축하 메시지 또는 관리자 삭제
export async function DELETE(req: NextRequest) {
    try {
        const body = await req.json();
        const { id, requester_id, church_id } = body;
        if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 });

        const { data: target, error: fetchErr } = await supabaseAdmin
            .from('activity_logs')
            .select('*')
            .eq('id', id)
            .eq('activity_type', 'BIRTHDAY_WISH')
            .maybeSingle();

        if (fetchErr) throw fetchErr;
        if (!target) return NextResponse.json({ error: '메시지를 찾을 수 없습니다.' }, { status: 404 });

        let isAuthorized = Boolean(requester_id && target.user_id === requester_id);
        if (!isAuthorized && requester_id) {
            const { data: adminCheck } = await supabaseAdmin
                .from('app_admins')
                .select('id, church_id, role')
                .eq('user_id', requester_id)
                .maybeSingle();
            if (adminCheck && (adminCheck.role === 'super_admin' || normalizeId(adminCheck.church_id) === normalizeId(church_id || target.church_id))) {
                isAuthorized = true;
            }
        }

        if (!isAuthorized) {
            return NextResponse.json({ error: '삭제 권한이 없습니다.' }, { status: 403 });
        }

        const { error: delErr } = await supabaseAdmin
            .from('activity_logs')
            .delete()
            .eq('id', id);

        if (delErr) throw delErr;
        return NextResponse.json({ success: true });
    } catch (err: any) {
        console.error('[BirthdayWishes DELETE Error]', err);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
