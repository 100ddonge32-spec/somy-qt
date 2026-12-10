import OpenAI from 'openai';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export const DEFAULT_COOMMI_URL = 'https://coommi.org/Board/Detail/9579/125816?category=0';
export const COOMMI_BOARD_LIST_URL = 'https://coommi.org/Board/Index/9579?category=0';

// 개역개정 66권 각 장별 절 수 표준 테이블 (단일 소스: qt-sync & /api/bible 공용)
export const CHAPTER_VERSE_COUNTS: number[][] = [
    // 창세기 (50)
    [31,25,24,26,32,22,24,22,29,32,32,20,18,24,21,16,27,33,38,18,34,24,20,67,34,35,46,22,35,43,55,32,20,31,29,43,36,30,23,23,57,38,34,34,28,34,31,22,33,26],
    // 출애굽기 (40)
    [22,25,22,31,23,30,25,32,35,29,10,51,22,31,27,36,16,27,25,26,36,31,33,18,40,37,21,43,46,38,18,35,23,35,35,38,29,31,43,38],
    // 레위기 (27)
    [17,16,17,35,19,30,38,36,24,20,47,8,59,57,33,34,16,30,37,27,24,33,44,23,55,46,34],
    // 민수기 (36)
    [54,34,51,49,31,27,89,26,23,36,35,16,33,45,41,50,13,32,22,29,35,41,30,25,18,65,23,31,40,16,54,42,56,29,34,13],
    // 신명기 (34)
    [46,37,29,49,33,25,26,20,29,22,32,32,18,29,23,22,20,22,21,20,23,30,25,22,19,19,26,68,29,20,30,52,29,12],
    // 여호수아 (24)
    [18,24,17,24,15,27,26,35,27,43,23,24,33,15,63,10,18,28,51,9,45,34,16,33],
    // 사사기 (21)
    [36,23,31,24,31,40,25,35,57,18,40,15,25,20,20,31,13,31,30,48,25],
    // 룻기 (4)
    [22,23,18,22],
    // 사무엘상 (31)
    [28,36,21,22,12,21,17,22,27,27,15,25,23,52,35,23,58,30,24,42,15,23,29,22,44,25,12,25,11,31,13],
    // 사무엘하 (24)
    [27,32,39,12,25,23,29,18,13,19,27,31,39,33,37,23,29,33,43,26,22,51,39,25],
    // 열왕기상 (22)
    [53,46,28,34,18,38,51,66,28,29,43,33,34,31,34,34,24,46,21,43,29,53],
    // 열왕기하 (25)
    [18,25,27,44,27,33,20,29,37,36,21,21,25,29,38,20,41,37,37,21,26,20,37,20,30],
    // 역대상 (29)
    [54,55,24,43,26,81,40,40,44,14,47,40,14,17,29,43,27,17,19,8,30,19,32,31,31,32,34,21,30],
    // 역대하 (36)
    [17,18,17,22,14,42,22,18,31,19,23,16,22,15,19,14,19,34,11,37,20,12,21,27,28,23,9,27,36,27,21,33,25,33,27,23],
    // 에스라 (10)
    [11,70,13,24,17,22,28,36,15,44],
    // 느헤미야 (13)
    [11,20,32,23,19,19,73,18,38,39,36,47,31],
    // 에스더 (10)
    [22,23,15,17,14,14,10,17,32,3],
    // 욥기 (42)
    [22,13,26,21,27,30,21,22,35,22,20,25,28,22,35,22,16,21,29,29,34,30,17,25,6,14,23,28,25,31,40,22,33,37,16,33,24,41,30,24,34,17],
    // 시편 (150)
    [6,12,8,8,12,10,17,9,20,18,7,8,6,7,5,11,15,50,14,9,13,31,6,10,22,12,14,9,11,12,24,11,22,22,28,12,40,22,13,17,13,11,5,26,17,11,9,14,20,23,19,9,6,7,23,13,11,11,17,12,8,12,11,10,13,20,7,35,36,5,24,20,28,23,10,12,20,72,13,19,16,8,18,12,13,17,7,18,52,17,16,15,5,23,11,13,12,9,9,5,8,28,22,35,45,48,43,13,31,7,10,10,9,8,18,19,2,29,176,7,8,9,4,8,5,6,5,6,8,8,3,18,3,3,21,26,9,8,24,13,10,7,12,15,21,10,20,14,9,6],
    // 잠언 (31)
    [33,22,35,27,23,35,27,36,18,32,31,28,25,35,33,33,28,24,29,30,31,29,35,34,28,28,27,28,27,33,31],
    // 전도서 (12)
    [18,26,22,16,20,12,29,17,18,20,10,14],
    // 아가 (8)
    [17,17,11,16,16,13,13,14],
    // 이사야 (66)
    [31,22,26,6,30,13,25,22,21,34,16,6,22,32,9,14,14,7,25,6,17,25,18,23,12,21,13,29,24,33,9,20,24,17,10,22,38,22,8,31,29,25,28,28,25,13,15,22,26,11,23,15,12,17,13,12,21,14,21,22,11,12,19,12,25,24],
    // 예레미야 (52)
    [19,37,25,31,31,30,34,22,26,25,23,17,27,22,21,21,27,23,15,18,14,30,40,10,38,24,22,17,32,24,40,44,26,22,19,32,21,28,18,16,18,22,13,30,5,28,7,47,39,46,64,34],
    // 예레미야애가 (5)
    [22,22,66,22,22],
    // 에스겔 (48)
    [28,10,27,17,17,14,27,18,11,22,25,28,23,23,8,63,24,32,14,49,32,31,49,27,17,21,36,26,21,26,18,32,33,31,15,38,28,23,29,49,26,20,27,31,25,24,23,35],
    // 다니엘 (12)
    [21,49,30,37,31,28,28,27,27,21,45,13],
    // 호세아 (14)
    [11,23,5,19,15,11,16,14,17,15,12,14,16,9],
    // 요엘 (3)
    [20,32,21],
    // 아모스 (9)
    [15,16,15,13,27,14,17,14,15],
    // 오바댜 (1)
    [21],
    // 요나 (4)
    [17,10,10,11],
    // 미가 (7)
    [16,13,12,13,15,16,20],
    // 나훔 (3)
    [15,13,19],
    // 하박국 (3)
    [17,20,19],
    // 스바냐 (3)
    [18,15,20],
    // 학개 (2)
    [15,23],
    // 스가랴 (14)
    [21,13,10,14,11,15,14,23,17,12,17,14,9,21],
    // 말라기 (4)
    [14,17,18,6],
    // 마태복음 (28)
    [25,23,17,25,48,34,29,34,38,42,30,50,58,36,39,28,27,35,30,34,46,46,39,51,46,75,66,20],
    // 마가복음 (16)
    [45,28,35,41,43,56,37,38,50,52,33,44,37,72,47,20],
    // 누가복음 (24)
    [80,52,38,44,39,49,50,56,62,42,54,59,35,35,32,31,37,43,48,47,38,71,56,53],
    // 요한복음 (21)
    [51,25,36,54,47,71,53,59,41,42,57,50,38,31,27,33,26,40,42,31,25],
    // 사도행전 (28)
    [26,47,26,37,42,15,60,40,43,48,30,25,52,28,41,40,34,28,41,38,40,30,35,27,27,32,44,31],
    // 로마서 (16)
    [32,29,31,25,21,23,25,39,33,21,36,21,14,23,33,27],
    // 고린도전서 (16)
    [31,16,23,21,13,20,40,13,27,33,34,31,13,40,58,24],
    // 고린도후서 (13)
    [24,17,18,18,21,18,16,24,15,18,33,21,13],
    // 갈라디아서 (6)
    [24,21,29,31,26,18],
    // 에베소서 (6)
    [23,22,21,32,33,24],
    // 빌립보서 (4)
    [30,30,21,23],
    // 골로새서 (4)
    [29,23,25,18],
    // 데살로니가전서 (5)
    [10,20,13,18,28],
    // 데살로니가후서 (3)
    [12,17,18],
    // 디모데전서 (6)
    [20,15,16,16,25,21],
    // 디모데후서 (4)
    [18,26,17,22],
    // 디도서 (3)
    [16,15,15],
    // 빌레몬서 (1)
    [25],
    // 히브리서 (13)
    [14,18,19,16,14,20,28,13,28,39,40,29,25],
    // 야고보서 (5)
    [27,26,18,17,20],
    // 베드로전서 (5)
    [25,25,22,19,14],
    // 베드로후서 (3)
    [21,22,18],
    // 요한일서 (5)
    [10,29,24,21,21],
    // 요한이서 (1)
    [13],
    // 요한삼서 (1)
    [15],
    // 유다서 (1)
    [25],
    // 요한계시록 (22)
    [20,29,22,11,14,17,17,13,21,11,19,17,18,20,8,21,18,24,21,15,27,21],
];

export function getChapterMaxVerse(bookIndex: number, chapter: number): number {
    return CHAPTER_VERSE_COUNTS[bookIndex - 1]?.[chapter - 1] || 30;
}

export interface BibleBookInfo {
    index: number;
    name: string;
    aliases: string[];
}

export const BIBLE_BOOKS: BibleBookInfo[] = [
    { index: 1, name: '창세기', aliases: ['창세기', '창'] },
    { index: 2, name: '출애굽기', aliases: ['출애굽기', '출'] },
    { index: 3, name: '레위기', aliases: ['레위기', '레'] },
    { index: 4, name: '민수기', aliases: ['민수기', '민'] },
    { index: 5, name: '신명기', aliases: ['신명기', '신'] },
    { index: 6, name: '여호수아', aliases: ['여호수아', '수'] },
    { index: 7, name: '사사기', aliases: ['사사기', '삿'] },
    { index: 8, name: '룻기', aliases: ['룻기', '룻'] },
    { index: 9, name: '사무엘상', aliases: ['사무엘상', '삼상'] },
    { index: 10, name: '사무엘하', aliases: ['사무엘하', '삼하'] },
    { index: 11, name: '열왕기상', aliases: ['열왕기상', '왕상'] },
    { index: 12, name: '열왕기하', aliases: ['열왕기하', '왕하'] },
    { index: 13, name: '역대상', aliases: ['역대상', '대상'] },
    { index: 14, name: '역대하', aliases: ['역대하', '대하'] },
    { index: 15, name: '에스라', aliases: ['에스라', '스'] },
    { index: 16, name: '느헤미야', aliases: ['느헤미야', '느'] },
    { index: 17, name: '에스더', aliases: ['에스더', '더'] },
    { index: 18, name: '욥기', aliases: ['욥기', '욥'] },
    { index: 19, name: '시편', aliases: ['시편', '시'] },
    { index: 20, name: '잠언', aliases: ['잠언', '잠'] },
    { index: 21, name: '전도서', aliases: ['전도서', '전'] },
    { index: 22, name: '아가', aliases: ['아가', '아'] },
    { index: 23, name: '이사야', aliases: ['이사야', '사'] },
    { index: 24, name: '예레미야', aliases: ['예레미야', '렘'] },
    { index: 25, name: '예레미야애가', aliases: ['예레미야애가', '애가', '애'] },
    { index: 26, name: '에스겔', aliases: ['에스겔', '겔'] },
    { index: 27, name: '다니엘', aliases: ['다니엘', '단'] },
    { index: 28, name: '호세아', aliases: ['호세아', '호'] },
    { index: 29, name: '요엘', aliases: ['요엘', '욜'] },
    { index: 30, name: '아모스', aliases: ['아모스', '암'] },
    { index: 31, name: '오바댜', aliases: ['오바댜', '옵'] },
    { index: 32, name: '요나', aliases: ['요나', '욘'] },
    { index: 33, name: '미가', aliases: ['미가', '미'] },
    { index: 34, name: '나훔', aliases: ['나훔', '나'] },
    { index: 35, name: '하박국', aliases: ['하박국', '합'] },
    { index: 36, name: '스바냐', aliases: ['스바냐', '습'] },
    { index: 37, name: '학개', aliases: ['학개', '학'] },
    { index: 38, name: '스가랴', aliases: ['스가랴', '슥'] },
    { index: 39, name: '말라기', aliases: ['말라기', '말'] },
    { index: 40, name: '마태복음', aliases: ['마태복음', '마태', '마'] },
    { index: 41, name: '마가복음', aliases: ['마가복음', '마가', '막'] },
    { index: 42, name: '누가복음', aliases: ['누가복음', '누가', '눅'] },
    { index: 43, name: '요한복음', aliases: ['요한복음', '요'] },
    { index: 44, name: '사도행전', aliases: ['사도행전', '행전', '행'] },
    { index: 45, name: '로마서', aliases: ['로마서', '롬'] },
    { index: 46, name: '고린도전서', aliases: ['고린도전서', '고전'] },
    { index: 47, name: '고린도후서', aliases: ['고린도후서', '고후'] },
    { index: 48, name: '갈라디아서', aliases: ['갈라디아서', '갈'] },
    { index: 49, name: '에베소서', aliases: ['에베소서', '엡'] },
    { index: 50, name: '빌립보서', aliases: ['빌립보서', '빌'] },
    { index: 51, name: '골로새서', aliases: ['골로새서', '골'] },
    { index: 52, name: '데살로니가전서', aliases: ['데살로니가전서', '살전'] },
    { index: 53, name: '데살로니가후서', aliases: ['데살로니가후서', '살후'] },
    { index: 54, name: '디모데전서', aliases: ['디모데전서', '딤전'] },
    { index: 55, name: '디모데후서', aliases: ['디모데후서', '딤후'] },
    { index: 56, name: '디도서', aliases: ['디도서', '딛'] },
    { index: 57, name: '빌레몬서', aliases: ['빌레몬서', '몬'] },
    { index: 58, name: '히브리서', aliases: ['히브리서', '히'] },
    { index: 59, name: '야고보서', aliases: ['야고보서', '약'] },
    { index: 60, name: '베드로전서', aliases: ['베드로전서', '벧전'] },
    { index: 61, name: '베드로후서', aliases: ['베드로후서', '벧후'] },
    { index: 62, name: '요한일서', aliases: ['요한일서', '요한1서', '요일'] },
    { index: 63, name: '요한이서', aliases: ['요한이서', '요한2서', '요이'] },
    { index: 64, name: '요한삼서', aliases: ['요한삼서', '요한3서', '요삼'] },
    { index: 65, name: '유다서', aliases: ['유다서', '유'] },
    { index: 66, name: '요한계시록', aliases: ['요한계시록', '계시록', '계'] },
];

export interface ParsedBibleRange {
    bookIndex: number;
    bookName: string;
    startChapter: number;
    startVerse: number;
    endChapter: number;
    endVerse: number;
    hasExplicitVerses: boolean;
    formattedReference: string;
    godpeopleUrl: string;
}

/**
 * HTML 엔티티 디코딩 및 태그 제거
 */
function stripTags(html: string): string {
    return html
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        // 인라인 서식 태그는 공백 없이 제거하여 '17–2</b><b>6</b>' 같은 숫자가 '17-2 6'으로 쪼개지는 현상 방지
        .replace(/<\/?(?:b|strong|i|em|u|s|span|font|small|sub|sup)[^>]*>/gi, '')
        .replace(/<(br|p|div|tr|li|h[1-6])[^>]*>/gi, '\n')
        .replace(/<\/(p|div|tr|li|h[1-6]|table|ul|ol)>/gi, '\n')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/gi, ' ')
        .replace(/&ndash;/gi, '–')
        .replace(/&mdash;/gi, '—')
        .replace(/&amp;/gi, '&')
        .replace(/&lt;/gi, '<')
        .replace(/&gt;/gi, '>')
        .replace(/&quot;/gi, '"')
        .replace(/&#39;/gi, "'")
        .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
        .replace(/[ \t]+/g, ' ')
        .replace(/\n\s*\n+/g, '\n')
        .trim();
}

/**
 * 성경 구절 문자열(예: "사도행전 15장 30–35절", "사도행전 15장 36-41절", "요한계시록 2:1-7")을 파싱합니다.
 * 하이픈(-), 엔대시(–, \u2013), 엠대시(—, \u2014), 물결(~, ∼)을 모두 인식합니다.
 */
export function parseBibleReference(rawRef: string): ParsedBibleRange | null {
    if (!rawRef) return null;
    const cleaned = rawRef
        .replace(/[\u2012\u2013\u2014\u2015\u2212~∼]/g, '-') // 모든 종류의 대시/물결을 표준 하이픈(-)으로 통일
        .replace(/\s+/g, ' ')
        .replace(/[()[\]]/g, ' ')
        // 인라인 HTML 태그 제거 등으로 두 자리 숫자가 공백 분리된 경우 복원 (예: "21장 17-2 6 절" -> "21장 17-26절")
        .replace(/(-\s*\d+)\s+(\d+)(?!\s*(?:장|편|:))/g, '$1$2')
        .replace(/((?:장|편|:)\s*\d+)\s+(\d+)(?=\s*(?:절|-|$))/g, '$1$2')
        .replace(/(\d+)\s+(\d+)(?=\s*(?:장|편|:))/g, '$1$2')
        .trim();

    const allAliases: { alias: string; book: BibleBookInfo }[] = [];
    for (const book of BIBLE_BOOKS) {
        for (const alias of book.aliases) {
            allAliases.push({ alias, book });
        }
    }
    allAliases.sort((a, b) => b.alias.length - a.alias.length);

    for (const { alias, book } of allAliases) {
        const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        // 패턴 1: "사도행전 15장 30-35절", "사도행전 15:30-35", "사도행전 15:30-16:5"
        const regexColon = new RegExp(
            `${escaped}\\s*(\\d+)\\s*(?:장|편|:)\\s*(\\d+)\\s*(?:절)?\\s*(?:-\\s*(?:(\\d+)\\s*(?:장|편|:)\\s*)?(\\d+)\\s*(?:절)?)?`,
            'i'
        );
        const match = cleaned.match(regexColon);
        if (match) {
            const startChapter = parseInt(match[1], 10);
            const startVerse = parseInt(match[2], 10);
            const endChapter = match[3] ? parseInt(match[3], 10) : startChapter;
            const endVerse = match[4] ? parseInt(match[4], 10) : startVerse;

            const code = `${String(book.index).padStart(2, '0')}${String(startChapter).padStart(3, '0')}`;
            const formattedReference =
                startChapter === endChapter
                    ? startVerse === endVerse
                        ? `${book.name} ${startChapter}:${startVerse}`
                        : `${book.name} ${startChapter}:${startVerse}-${endVerse}`
                    : `${book.name} ${startChapter}:${startVerse}-${endChapter}:${endVerse}`;

            return {
                bookIndex: book.index,
                bookName: book.name,
                startChapter,
                startVerse,
                endChapter,
                endVerse,
                hasExplicitVerses: true,
                formattedReference,
                godpeopleUrl: `https://cnts.godpeople.com/words/${code}`,
            };
        }

        // 패턴 2: 장만 있는 경우 (예: "사도행전 15장")
        const regexChapterOnly = new RegExp(`${escaped}\\s*(\\d+)(?:\\s*-\\s*(\\d+))?\\s*(?:장|편)?`, 'i');
        const chapMatch = cleaned.match(regexChapterOnly);
        if (chapMatch) {
            const startChapter = parseInt(chapMatch[1], 10);
            const endChapter = chapMatch[2] ? parseInt(chapMatch[2], 10) : startChapter;
            const code = `${String(book.index).padStart(2, '0')}${String(startChapter).padStart(3, '0')}`;
            return {
                bookIndex: book.index,
                bookName: book.name,
                startChapter,
                startVerse: 1,
                endChapter,
                endVerse: 20,
                hasExplicitVerses: false,
                formattedReference:
                    startChapter === endChapter
                        ? `${book.name} ${startChapter}장`
                        : `${book.name} ${startChapter}-${endChapter}장`,
                godpeopleUrl: `https://cnts.godpeople.com/words/${code}`,
            };
        }
    }

    return null;
}

/**
 * 꿈미 상세 페이지 HTML에서 제목(날짜)과 '본문 : ...' 구절을 추출합니다.
 */
function parseCoommiDetailHtml(html: string): {
    headlineDate: string;
    reference: string | null;
} {
    let headlineDate = '';

    // 1. JSON-LD 또는 .document-title 에서 게시글 제목(예: "2026년 11월 22일") 확인
    const jsonLdMatch = html.match(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/i);
    if (jsonLdMatch && jsonLdMatch[1]) {
        try {
            const ld = JSON.parse(jsonLdMatch[1].trim());
            if (ld.headline) headlineDate = String(ld.headline).trim();
            // description 안에도 "본문 : 사도행전 15장 30–35절"이 들어 있음
            if (ld.description) {
                const descMatch = String(ld.description).match(/본문\s*[:：]\s*([^\n\r]+?)(?:\s+주\s+안에|\s+\d+\.|\n|$)/);
                if (descMatch && descMatch[1]) {
                    const parsed = parseBibleReference(descMatch[1]);
                    // JSON-LD 요약문이 잘리거나 끝절이 시작절보다 작은 역전 범위면 본문 HTML 전체 파싱으로 넘김
                    if (parsed && !(parsed.hasExplicitVerses && parsed.startChapter === parsed.endChapter && parsed.endVerse < parsed.startVerse)) {
                        return { headlineDate, reference: parsed.formattedReference };
                    }
                }
            }
        } catch {
            // ignore JSON-LD parse error
        }
    }

    if (!headlineDate) {
        const titleMatch = html.match(/class=["'][^"']*document-title[^"']*["'][^>]*>([\s\S]*?)<\//i);
        if (titleMatch && titleMatch[1]) {
            headlineDate = stripTags(titleMatch[1]);
        }
    }

    // 2. 본문 텍스트에서 "본문 : 사도행전 15장 30–35절" 추출
    const cleanText = stripTags(html);
    const lines = cleanText.split('\n').map((l) => l.trim()).filter(Boolean);
    for (const line of lines) {
        const m = line.match(/^본문\s*[:：]\s*(.+)$/);
        if (m && m[1]) {
            const parsed = parseBibleReference(m[1]);
            if (parsed) {
                return { headlineDate, reference: parsed.formattedReference };
            }
        }
    }

    // 줄 중간에 "본문 : ..."이 있는 경우
    const inlineMatch = cleanText.match(/본문\s*[:：]\s*([가-힣]+\s*\d+\s*(?:장|편|:)\s*\d+[\s\u2012-\u2015~∼\-0-9절장:]*)/);
    if (inlineMatch && inlineMatch[1]) {
        const parsed = parseBibleReference(inlineMatch[1]);
        if (parsed) {
            return { headlineDate, reference: parsed.formattedReference };
        }
    }

    return { headlineDate, reference: null };
}

/**
 * 꿈미 페이지(상세 페이지 하단 리스트 또는 /Board/Index/9579) HTML에서
 * 원하는 날짜(예: "2026년 11월 22일")에 해당하는 게시글 URL을 찾습니다.
 */
function findCoommiPostUrlForDate(html: string, year: number, month: number, day: number): string | null {
    const padM = String(month).padStart(2, '0');
    const padD = String(day).padStart(2, '0');

    // 꿈미 게시판 제목 형식: "2026년 11월 22일" 또는 "11월 22일"
    const targetPatterns = [
        new RegExp(`${year}년\\s*0?${month}월\\s*0?${day}일`),
        new RegExp(`${year}[-./]\\s*${padM}[-./]\\s*${padD}`),
        new RegExp(`0?${month}월\\s*0?${day}일`),
    ];

    const linkRegex = /<a[^>]+href=["'](\/Board\/Detail\/9579\/\d+[^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi;
    let match: RegExpExecArray | null;

    while ((match = linkRegex.exec(html)) !== null) {
        const href = match[1];
        const linkText = stripTags(match[2]);
        if (targetPatterns.some((p) => p.test(linkText))) {
            return `https://coommi.org${href.replace(/&amp;/g, '&')}`;
        }
    }

    return null;
}

/**
 * 1단계: 꿈미(coommi.org) 사이트에서 특정 날짜(YYYY-MM-DD)의 큐티 성경 구절 범위를 가져옵니다.
 * - 각 날짜별 게시글(예: 제목 "2026년 11월 22일" -> /Board/Detail/9579/125817?category=0)을 정확히 찾아
 *   본문 내 "본문 : 사도행전 15장 36-41절"을 추출합니다.
 */
export async function fetchCoommiReference(
    date: string,
    customCoommiUrl?: string
): Promise<{ reference: string; sourceUrl: string; fromCoommi: boolean }> {
    const [yearStr, monthStr, dayStr] = date.split('-');
    const year = parseInt(yearStr, 10);
    const month = parseInt(monthStr, 10);
    const day = parseInt(dayStr, 10);

    // 사용자가 실수로 /Board/List/9579를 넣었더라도 실제 작동하는 /Board/Index/9579로 자동 보정
    let initialUrl = (customCoommiUrl?.trim() || process.env.COOMMI_QT_URL || DEFAULT_COOMMI_URL).replace(
        '/Board/List/9579',
        '/Board/Index/9579'
    );

    const fetchHeaders = {
        'User-Agent':
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7',
    };

    const dateTitleRegex = new RegExp(`(?:${year}년\\s*)?0?${month}월\\s*0?${day}일`);

    // 1. 먼저 지정된 URL(예: /Board/Detail/9579/125816?category=0)을 가져옵니다.
    //    (꿈미 상세 페이지 하단에는 전체 게시글 리스트 테이블이 함께 포함되어 있습니다!)
    const entryUrls = [initialUrl];
    if (!entryUrls.includes(COOMMI_BOARD_LIST_URL)) {
        entryUrls.push(COOMMI_BOARD_LIST_URL);
    }

    for (const url of entryUrls) {
        try {
            const res = await fetch(url, { headers: fetchHeaders, cache: 'no-store' });
            if (!res.ok) continue;
            const html = await res.text();

            // 1-A. 현재 페이지 자체가 요청한 날짜(예: "2026년 11월 21일")의 상세 게시글인지 확인
            const detailInfo = parseCoommiDetailHtml(html);
            if (detailInfo.reference && detailInfo.headlineDate && dateTitleRegex.test(detailInfo.headlineDate)) {
                return {
                    reference: detailInfo.reference,
                    sourceUrl: url,
                    fromCoommi: true,
                };
            }

            // 1-B. 현재 페이지(또는 하단 게시판 목록)에서 요청한 날짜("2026년 11월 22일")의 게시글 링크 찾기
            const matchedPostUrl = findCoommiPostUrlForDate(html, year, month, day);
            if (matchedPostUrl) {
                const targetRes = await fetch(matchedPostUrl, { headers: fetchHeaders, cache: 'no-store' });
                if (targetRes.ok) {
                    const targetHtml = await targetRes.text();
                    const targetInfo = parseCoommiDetailHtml(targetHtml);
                    if (targetInfo.reference) {
                        return {
                            reference: targetInfo.reference,
                            sourceUrl: matchedPostUrl,
                            fromCoommi: true,
                        };
                    }
                }
            }
        } catch (err) {
            console.warn(`[Coommi Fetch Warning] Failed on ${url}:`, err);
        }
    }

    // 2. 만약 리스트 1페이지에 없는 과거/미래 날짜라면 2~3페이지까지 추가 탐색
    for (let page = 2; page <= 3; page++) {
        const pageUrl = `https://coommi.org/Board/Index/9579?page=${page}&category=0`;
        try {
            const res = await fetch(pageUrl, { headers: fetchHeaders, cache: 'no-store' });
            if (!res.ok) continue;
            const html = await res.text();
            const matchedPostUrl = findCoommiPostUrlForDate(html, year, month, day);
            if (matchedPostUrl) {
                const targetRes = await fetch(matchedPostUrl, { headers: fetchHeaders, cache: 'no-store' });
                if (targetRes.ok) {
                    const targetHtml = await targetRes.text();
                    const targetInfo = parseCoommiDetailHtml(targetHtml);
                    if (targetInfo.reference) {
                        return {
                            reference: targetInfo.reference,
                            sourceUrl: matchedPostUrl,
                            fromCoommi: true,
                        };
                    }
                }
            }
        } catch {
            // ignore pagination error
        }
    }

    return {
        reference: '',
        sourceUrl: initialUrl,
        fromCoommi: false,
    };
}

/**
 * 2단계: 갓피플 성경(cnts.godpeople.com/words/{ucode} 및 godpick.godpeople.com/ajax.getbible.php)에서
 * 개역개정(rv) 성경 원문을 글자 하나 틀리지 않고 그대로 가져옵니다.
 */
export async function fetchGodpeopleBibleText(reference: string): Promise<{
    reference: string;
    passage: string;
    godpeopleUrl: string;
    fromGodpeople: boolean;
}> {
    const parsed = parseBibleReference(reference);
    if (!parsed) {
        return {
            reference: reference.trim(),
            passage: '',
            godpeopleUrl: 'https://cnts.godpeople.com',
            fromGodpeople: false,
        };
    }

    const endChap = parsed.hasExplicitVerses ? parsed.endChapter : parsed.startChapter;
    const allVerses: string[] = [];
    let resolvedUrl = parsed.godpeopleUrl;

    for (let ch = parsed.startChapter; ch <= endChap; ch++) {
        // ucode 계산: 예) 사도행전(44) 15장(015) -> 44015, 요한계시록(66) 2장(002) -> 66002, 창세기(01) 1장(001) -> 1001
        const ucodeNum = parsed.bookIndex * 1000 + ch;
        const ucodeStr5 = `${String(parsed.bookIndex).padStart(2, '0')}${String(ch).padStart(3, '0')}`;
        const pageUrl = `https://cnts.godpeople.com/words/${ucodeStr5}`;
        resolvedUrl = pageUrl;

        const chapterMaxVerse = getChapterMaxVerse(parsed.bookIndex, ch);
        const vStart = ch === parsed.startChapter ? Math.max(1, parsed.startVerse) : 1;
        const vEnd = parsed.hasExplicitVerses
            ? ch === endChap
                ? Math.min(chapterMaxVerse, Math.max(vStart, parsed.endVerse))
                : chapterMaxVerse
            : chapterMaxVerse;

        let chapterLoaded = false;

        // 방법 1: 갓피플 성경 공식 JSON API (https://godpick.godpeople.com/ajax.getbible.php) 직접 호출
        try {
            const apiRes = await fetch('https://godpick.godpeople.com/ajax.getbible.php', {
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
                    ver: 'rv', // 개역개정
                    ucode: ucodeNum,
                    ujeol_s: vStart,
                    ujeol_e: vEnd,
                    full: 1,
                }),
                cache: 'no-store',
            });

            if (apiRes.ok) {
                const json = await apiRes.json();
                if (json && json.success && Array.isArray(json.result) && json.result.length > 0) {
                    const filtered = json.result.filter((item: any) => {
                        const j = parseInt(String(item.jeol || item.no), 10);
                        return j >= vStart && j <= vEnd;
                    });

                    if (filtered.length > 0) {
                        for (const item of filtered) {
                            const j = String(item.jeol || item.no).trim();
                            const phrase = stripTags(String(item.phrase || '')).trim();
                            allVerses.push(`${j}. ${phrase}`);
                        }
                        chapterLoaded = true;
                    }
                }
            }
        } catch (apiErr) {
            console.warn(`[Godpeople API Warning] Failed on ucode ${ucodeNum}:`, apiErr);
        }

        // 방법 2: API 응답 실패 시 https://cnts.godpeople.com/words/{ucodeStr5} HTML의 <li id="B{절번호}"> 파싱
        if (!chapterLoaded) {
            try {
                const htmlRes = await fetch(pageUrl, {
                    headers: {
                        'User-Agent':
                            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
                        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                    },
                    cache: 'no-store',
                });

                if (htmlRes.ok) {
                    const html = await htmlRes.text();
                    // <li id="B30" ...><span ...>30</span><span ...>말씀본문</span></li>
                    const liRegex = /<li[^>]+id=["']B(\d+)["'][^>]*>([\s\S]*?)<\/li>/gi;
                    let m: RegExpExecArray | null;
                    const foundInHtml: { num: number; text: string }[] = [];

                    while ((m = liRegex.exec(html)) !== null) {
                        const vNum = parseInt(m[1], 10);
                        if (vNum >= vStart && vNum <= vEnd) {
                            const innerHtml = m[2];
                            // 두 번째 span(또는 첫 번째 절번호 span 제거 후 텍스트) 추출
                            const spans = Array.from(innerHtml.matchAll(/<span[^>]*>([\s\S]*?)<\/span>/gi));
                            let verseText = '';
                            if (spans.length >= 2) {
                                verseText = stripTags(spans[spans.length - 1][1]);
                            } else {
                                verseText = stripTags(innerHtml).replace(new RegExp(`^${vNum}\\s*`), '');
                            }
                            if (verseText) {
                                foundInHtml.push({ num: vNum, text: verseText });
                            }
                        }
                    }

                    if (foundInHtml.length > 0) {
                        for (const v of foundInHtml) {
                            allVerses.push(`${v.num}. ${v.text}`);
                        }
                        chapterLoaded = true;
                    }
                }
            } catch (htmlErr) {
                console.warn(`[Godpeople HTML Warning] Failed on ${pageUrl}:`, htmlErr);
            }
        }
    }

    if (allVerses.length > 0) {
        return {
            reference: parsed.formattedReference,
            passage: allVerses.join('\n'),
            godpeopleUrl: resolvedUrl,
            fromGodpeople: true,
        };
    }

    return {
        reference: parsed.formattedReference,
        passage: '',
        godpeopleUrl: resolvedUrl,
        fromGodpeople: false,
    };
}

/**
 * 3단계: 성경 구절과 개역개정 본문을 바탕으로 개혁주의/주만나 스타일 해설, 질문 3개, 기도문을 생성합니다.
 */
export async function generateQtReflection(reference: string, passage: string): Promise<{
    interpretation: string;
    question1: string;
    question2: string;
    question3: string;
    prayer: string;
}> {
    const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        response_format: { type: 'json_object' },
        messages: [
            {
                role: 'system',
                content: `당신은 개혁주의 신학(Reformed Theology)에 입각하여 말씀을 해석하는 신중한 목회자이자, 성도를 아끼는 따뜻한 큐티 전문가입니다. 성도들이 말씀을 깊이 묵상하고 삶에 적용할 수 있도록, 상담실에서 마주 앉아 대화하듯 부드럽고 친절한 경어체('~해요', '~입니다')를 사용해 주세요.
주어진 개역개정 성경 본문을 바탕으로 다음을 작성하세요:
1. 본문 해설: 개혁주의 신학의 관점을 반영하되, 목회자가 성도에게 조근조근 들려주듯 따뜻하게 해설해주세요. 분량은 10줄 이상으로 충분하고 풍성하게 작성하며, 어려운 용어보다는 삶에 닿는 언어를 사용해주세요. 원어(히브리어/헬라어)나 배경 의미가 필요하다면 <참고> 또는 <묵상 포인트> 형식으로 함께 설명해주세요.
2. 묵상 질문 3개 (오륜교회 '주만나' 큐티 스타일 반영):
   - 본문의 성경적 흐름과 역사적/문맥적 맥락을 충분히 이해한 깊이 있는 질문이어야 합니다.
   - 성도가 오늘 하루 삶의 자리(가정, 일터, 인간관계, 개인의 연약함이나 성품 등)에서 맞닥뜨리는 실존적인 고민들과 본문의 사건/메시지를 긴밀하게 연결하세요.
   - 내 생각과 방법으로 인생을 통제하거나 해결하려 했던 영역은 무엇인지 돌아보게 하고, 하나님의 성품과 절대 주권을 온전히 신뢰하며 내려놓도록 직면시키는 질문이어야 합니다.
   - 막연하고 추상적인 결단 대신, 오늘 당장 실천할 수 있는 '멈추어야 할 행동'이나 '새롭게 시작해야 할 일' 등 구체적인 적용점을 이끌어내도록 질문을 다듬어 주세요.
3. 마무리 기도문 1개: 본문의 은혜가 성도의 삶에 임하기를 간구하는 따뜻한 기도

반드시 아래 JSON 형식으로만 답하세요:
{"interpretation":"해설 내용","question1":"질문1","question2":"질문2","question3":"질문3","prayer":"기도문"}`,
            },
            {
                role: 'user',
                content: `성경구절: ${reference}\n본문:\n${passage}`,
            },
        ],
        temperature: 0.7,
        max_tokens: 1800,
    });

    const content = response.choices[0]?.message?.content || '{}';
    return JSON.parse(content);
}
