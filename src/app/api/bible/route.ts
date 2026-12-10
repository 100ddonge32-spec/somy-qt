import { NextRequest, NextResponse } from 'next/server';
import { fetchGodpeopleBibleText, getChapterMaxVerse, parseBibleReference } from '@/lib/qt-sync';

// 장 전체 본문 캐시 (메모리 캐시로 반복 조회 즉시 응답)
const fullChapterPassageCache = new Map<number, string>();
const exactMaxVerseCache = new Map<number, number>();

async function queryGodpeopleRange(ucodeNum: number, vStart: number, vEnd: number) {
    const res = await fetch('https://godpick.godpeople.com/ajax.getbible.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Origin: 'https://cnts.godpeople.com',
            Referer: 'https://cnts.godpeople.com/',
            'User-Agent':
                'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        },
        body: JSON.stringify({
            task: 'Phrase',
            ver: 'rv',
            ucode: ucodeNum,
            ujeol_s: vStart,
            ujeol_e: vEnd,
            full: 1,
        }),
        cache: 'no-store',
    });
    if (!res.ok) return null;
    return res.json();
}

function formatGodpeopleRows(rows: any[]): string {
    return rows
        .map((item: any) => {
            const j = String(item.jeol || item.no).trim();
            const phrase = String(item.phrase || '')
                .replace(/<[^>]+>/g, ' ')
                .replace(/\s+/g, ' ')
                .trim();
            return `${j}. ${phrase}`;
        })
        .join('\n');
}

async function fetchFullSingleChapter(bookIndex: number, chapter: number): Promise<string> {
    const ucodeNum = bookIndex * 1000 + chapter;
    if (fullChapterPassageCache.has(ucodeNum)) {
        return fullChapterPassageCache.get(ucodeNum)!;
    }

    const guessedMax =
        exactMaxVerseCache.get(ucodeNum) ||
        getChapterMaxVerse(bookIndex, chapter);

    // 1차 시도: 표준 장별 절 수로 단 1회 호출
    const firstTry = await queryGodpeopleRange(ucodeNum, 1, guessedMax);
    if (firstTry && firstTry.success && Array.isArray(firstTry.result) && firstTry.result.length > 0) {
        const passage = formatGodpeopleRows(firstTry.result);
        exactMaxVerseCache.set(ucodeNum, guessedMax);
        fullChapterPassageCache.set(ucodeNum, passage);
        return passage;
    }

    // 2차 안전장치: 절 수 오차(error_code 775) 발생 시 이진 탐색으로 정확한 끝 절 번호 자동 확정
    let lo = 1;
    let hi = 176;
    let bestRows: any[] | null = null;
    while (lo <= hi) {
        const mid = Math.floor((lo + hi) / 2);
        const probe = await queryGodpeopleRange(ucodeNum, 1, mid);
        if (probe && probe.success && Array.isArray(probe.result) && probe.result.length > 0) {
            bestRows = probe.result;
            exactMaxVerseCache.set(ucodeNum, mid);
            lo = mid + 1;
        } else {
            hi = mid - 1;
        }
    }

    if (bestRows && bestRows.length > 0) {
        const passage = formatGodpeopleRows(bestRows);
        fullChapterPassageCache.set(ucodeNum, passage);
        return passage;
    }

    return '';
}

export async function POST(req: NextRequest) {
    const body = await req.json();
    const { reference, fullChapter } = body || {};

    if (!reference) {
        return NextResponse.json({ error: '성경 구절을 입력해주세요.' }, { status: 400 });
    }

    try {
        const parsed = parseBibleReference(reference);

        // 장 전체 조회 요청(성경통독방)이거나 명시적 절 지정 없이 장만 입력된 경우 전체 절을 빠짐없이 반환
        if (parsed && (fullChapter || !parsed.hasExplicitVerses)) {
            const unit = parsed.bookName === '시편' ? '편' : '장';
            const passage = await fetchFullSingleChapter(parsed.bookIndex, parsed.startChapter);
            if (passage) {
                return NextResponse.json({
                    reference: `${parsed.bookName} ${parsed.startChapter}${unit}`,
                    passage,
                    godpeopleUrl: parsed.godpeopleUrl,
                    fromGodpeople: true,
                });
            }
        }

        const result = await fetchGodpeopleBibleText(reference);
        if (!result.passage) {
            return NextResponse.json({ error: '성경 본문 가져오기 실패' }, { status: 500 });
        }

        return NextResponse.json({
            reference: result.reference || reference,
            passage: result.passage,
            godpeopleUrl: result.godpeopleUrl,
            fromGodpeople: result.fromGodpeople,
        });
    } catch (err) {
        console.error('Bible fetch error:', err);
        return NextResponse.json({ error: '성경 본문 가져오기 실패' }, { status: 500 });
    }
}
