import { NextRequest, NextResponse } from "next/server";
import { readFileSync } from "fs";
import { join } from "path";
import type { Restaurant, RestaurantWithStatus } from "@/types/restaurant";
import { getKSTNow, getStatus, getTodayHours, weightedShuffle } from "@/lib/time";

function loadRestaurants(): Restaurant[] {
  const filePath = join(process.cwd(), "data", "restaurants.json");
  const raw = readFileSync(filePath, "utf-8");
  return JSON.parse(raw) as Restaurant[];
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const category = searchParams.get("category") ?? "전체";
  const status = searchParams.get("status") ?? "영업중";

  const { day_of_week, timeStr } = getKSTNow();

  let restaurants = loadRestaurants();

  // Category filter
  if (category !== "전체") {
    restaurants = restaurants.filter((r) => r.category === category);
  }

  // Attach status and today hours
  const withStatus: RestaurantWithStatus[] = restaurants.map((r) => ({
    ...r,
    status: getStatus(r.hours, day_of_week, timeStr),
    today_hours: getTodayHours(r.hours, day_of_week),
  }));

  // Status filter
  const filtered =
    status === "영업중"
      ? withStatus.filter((r) => r.status === "영업중")
      : withStatus;

  // Weighted shuffle
  const shuffled = weightedShuffle(filtered);

  return NextResponse.json(shuffled);
}
