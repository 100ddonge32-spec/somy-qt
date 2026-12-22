/**
 * KST(한국 표준시) 기준 양력/음력 생일 계산 유틸리티
 */

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

export function getKstNow(now: Date = new Date()): Date {
    return new Date(now.getTime() + KST_OFFSET_MS);
}

/** KST 기준 YYYY-MM-DD 문자열 반환 */
export function getKstTodayString(now: Date = new Date()): string {
    return getKstNow(now).toISOString().slice(0, 10);
}

/** KST 기준 양력 MM-DD 반환 */
export function getKstSolarMMDD(now: Date = new Date()): string {
    return getKstTodayString(now).slice(5, 10);
}

export interface LunarDateInfo {
    mmdd: string;
    month: number;
    day: number;
    isLeap: boolean;
    year: number | null;
}

/**
 * KST 기준 오늘(또는 지정 시각)의 음력 월/일 정보 반환.
 * - `en-u-ca-chinese` + `formatToParts` 를 우선 사용하여 iOS Safari/Chrome/Node 환경 차이와
 *   '정월'/'윤달' 문자열 파싱 오류를 원천 차단합니다.
 */
export function getLunarDateInfo(now: Date = new Date()): LunarDateInfo | null {
    try {
        const fmtEn = new Intl.DateTimeFormat('en-u-ca-chinese', {
            timeZone: 'Asia/Seoul',
            year: 'numeric',
            month: 'numeric',
            day: 'numeric',
        });
        const parts = fmtEn.formatToParts(now);
        const monthRaw = parts.find((p) => p.type === 'month')?.value || '';
        const dayRaw = parts.find((p) => p.type === 'day')?.value || '';
        const yearRaw = parts.find((p) => (p.type as string) === 'relatedYear' || p.type === 'year')?.value || '';

        const isLeap = /bis|윤/i.test(monthRaw);
        const monthNum = parseInt(monthRaw.replace(/\D/g, ''), 10);
        const dayNum = parseInt(dayRaw.replace(/\D/g, ''), 10);
        const yearNum = parseInt(yearRaw.replace(/\D/g, ''), 10);

        if (Number.isFinite(monthNum) && Number.isFinite(dayNum) && monthNum >= 1 && monthNum <= 12 && dayNum >= 1 && dayNum <= 31) {
            return {
                mmdd: `${String(monthNum).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`,
                month: monthNum,
                day: dayNum,
                isLeap,
                year: Number.isFinite(yearNum) ? yearNum : null,
            };
        }
    } catch {
        // fallback below
    }

    try {
        const koFormatted = new Intl.DateTimeFormat('ko-KR-u-ca-chinese', {
            timeZone: 'Asia/Seoul',
            month: '2-digit',
            day: '2-digit',
        }).format(now);

        const isLeap = koFormatted.includes('윤');
        const normalized = koFormatted.replace(/정월/g, '01').replace(/섣달/g, '12');
        const nums = normalized.match(/\d+/g);
        if (nums && nums.length >= 2) {
            // If year was accidentally emitted first (4 digits), take the last two numbers
            const pair = nums[0].length === 4 && nums.length >= 3 ? nums.slice(-2) : nums;
            const monthNum = parseInt(pair[0], 10);
            const dayNum = parseInt(pair[1], 10);
            if (monthNum >= 1 && monthNum <= 12 && dayNum >= 1 && dayNum <= 31) {
                return {
                    mmdd: `${String(monthNum).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`,
                    month: monthNum,
                    day: dayNum,
                    isLeap,
                    year: null,
                };
            }
        }
    } catch {
        // ignore
    }

    return null;
}

/**
 * KST 기준 오늘의 음력 MM-DD 반환.
 * 윤달(평달과 같은 숫자의 2번째 달)에는 일반 음력 생일이 중복 축하되지 않도록 null 반환.
 */
export function getLunarTodayMMDD(now: Date = new Date()): string | null {
    const info = getLunarDateInfo(now);
    if (!info || info.isLeap) return null;
    return info.mmdd;
}

/** YYYY-MM-DD / YYYY.MM.DD / MM-DD 등 다양한 생년월일 문자열에서 MM-DD 추출 */
export function extractBirthMMDD(birthdate?: string | null): string | null {
    if (!birthdate) return null;
    const raw = String(birthdate).trim();
    const fullMatch = raw.match(/(\d{4})[-./](\d{1,2})[-./](\d{1,2})/);
    if (fullMatch) {
        return `${fullMatch[2].padStart(2, '0')}-${fullMatch[3].padStart(2, '0')}`;
    }
    const shortMatch = raw.match(/^(\d{1,2})[-./](\d{1,2})$/);
    if (shortMatch) {
        return `${shortMatch[1].padStart(2, '0')}-${shortMatch[2].padStart(2, '0')}`;
    }
    if (raw.length >= 10) {
        return raw.slice(5, 10);
    }
    return null;
}

/** 양력/음력 여부를 반영하여 오늘이 해당 성도의 생일인지 판별 */
export function isMemberBirthdayToday(
    member: { birthdate?: string | null; is_birthdate_lunar?: boolean | null } | null | undefined,
    now: Date = new Date()
): boolean {
    if (!member?.birthdate) return false;
    const bd = extractBirthMMDD(member.birthdate);
    if (!bd) return false;

    if (member.is_birthdate_lunar) {
        const lunarToday = getLunarTodayMMDD(now);
        return Boolean(lunarToday && bd === lunarToday);
    }
    return bd === getKstSolarMMDD(now);
}
