/**
 * 카카오 로컬 API를 사용해 아주대 정문 근처 음식점 데이터를 수집합니다.
 * 실행: KAKAO_API_KEY=xxx npm run crawl
 */

import { writeFileSync, mkdirSync } from "fs";
import { join } from "path";
import type { Restaurant, DayKey, DayHours, WeekHours } from "../types/restaurant";

const KAKAO_API_KEY = process.env.KAKAO_API_KEY;
if (!KAKAO_API_KEY) {
  console.error("KAKAO_API_KEY 환경변수가 설정되지 않았습니다.");
  process.exit(1);
}

// 아주대 정문 좌표 (경기도 수원시 영통구 원천동)
const CENTER_X = 127.0444;
const CENTER_Y = 37.2797;
const RADIUS = 1000; // 1km

const CATEGORY_MAP: Record<string, string> = {
  "한식": "한식",
  "양식": "양식",
  "중식": "중식",
  "일식": "일식",
  "패스트푸드": "양식",
  "분식": "한식",
  "카페": "기타",
  "술집": "기타",
};

function mapCategory(kakaoCategory: string): string {
  for (const [key, val] of Object.entries(CATEGORY_MAP)) {
    if (kakaoCategory.includes(key)) return val;
  }
  return "기타";
}

interface KakaoPlace {
  id: string;
  place_name: string;
  category_name: string;
  phone: string;
  road_address_name: string;
  place_url: string;
  x: string;
  y: string;
}

interface KakaoResponse {
  documents: KakaoPlace[];
  meta: {
    is_end: boolean;
    pageable_count: number;
    total_count: number;
  };
}

async function fetchPlaces(page: number): Promise<KakaoResponse> {
  const url = new URL("https://dapi.kakao.com/v2/local/search/category.json");
  url.searchParams.set("category_group_code", "FD6"); // 음식점
  url.searchParams.set("x", String(CENTER_X));
  url.searchParams.set("y", String(CENTER_Y));
  url.searchParams.set("radius", String(RADIUS));
  url.searchParams.set("page", String(page));
  url.searchParams.set("size", "15");
  url.searchParams.set("sort", "distance");

  const res = await fetch(url.toString(), {
    headers: { Authorization: `KakaoAK ${KAKAO_API_KEY}` },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`카카오 API 오류 ${res.status}: ${text}`);
  }

  return res.json() as Promise<KakaoResponse>;
}

/**
 * 영업시간 정보는 카카오 로컬 API의 기본 응답에 포함되지 않습니다.
 * 실제 서비스에서는 카카오 Place 상세 API나 별도 크롤링이 필요하나,
 * 여기서는 일반적인 음식점 패턴으로 추정 데이터를 생성합니다.
 */
function generateHours(): WeekHours {
  const days: DayKey[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
  const hours: WeekHours = {};

  const patterns = [
    // 월~금 영업, 토 영업, 일 휴무
    { weekdays: true, sat: true, sun: false, breaktime: false },
    // 월~일 영업, 브레이크타임 있음
    { weekdays: true, sat: true, sun: true, breaktime: true },
    // 월~토 영업, 일 휴무
    { weekdays: true, sat: true, sun: false, breaktime: true },
  ];

  const pattern = patterns[Math.floor(Math.random() * patterns.length)];

  const dayMap: Record<DayKey, boolean> = {
    mon: pattern.weekdays,
    tue: pattern.weekdays,
    wed: pattern.weekdays,
    thu: pattern.weekdays,
    fri: pattern.weekdays,
    sat: pattern.sat,
    sun: pattern.sun,
  };

  for (const day of days) {
    if (!dayMap[day]) {
      hours[day] = null;
      continue;
    }

    const dayHours: DayHours = {
      open: "11:00",
      close: "21:00",
      break_start: null,
      break_end: null,
    };

    if (pattern.breaktime) {
      dayHours.break_start = "15:00";
      dayHours.break_end = "17:00";
    }

    hours[day] = dayHours;
  }

  return hours;
}

async function main() {
  console.log("카카오 로컬 API로 음식점 데이터 수집 시작...");
  const allPlaces: KakaoPlace[] = [];
  let page = 1;

  while (allPlaces.length < 100) {
    console.log(`  페이지 ${page} 요청 중...`);
    const data = await fetchPlaces(page);
    allPlaces.push(...data.documents);
    console.log(`  ${data.documents.length}개 수집 (누적: ${allPlaces.length}개)`);

    if (data.meta.is_end || data.documents.length === 0) break;
    page++;

    // API 레이트 리밋 방지
    await new Promise((r) => setTimeout(r, 200));
  }

  const restaurants: Restaurant[] = allPlaces
    .slice(0, 100)
    .map((place, idx) => ({
      id: idx + 1,
      name: place.place_name,
      category: mapCategory(place.category_name),
      image_url: `https://via.placeholder.com/400x225/f3f4f6/9ca3af?text=${encodeURIComponent(place.place_name)}`,
      weight: 1,
      hours: generateHours(),
    }));

  mkdirSync(join(process.cwd(), "data"), { recursive: true });
  const outPath = join(process.cwd(), "data", "restaurants.json");
  writeFileSync(outPath, JSON.stringify(restaurants, null, 2), "utf-8");

  console.log(`\n완료! ${restaurants.length}개 음식점 데이터 저장: ${outPath}`);

  const categories = restaurants.reduce<Record<string, number>>((acc, r) => {
    acc[r.category] = (acc[r.category] ?? 0) + 1;
    return acc;
  }, {});
  console.log("카테고리 분포:", categories);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
