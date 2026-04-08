import { NextResponse } from "next/server";
import { getKSTNow } from "@/lib/time";

export async function GET() {
  const { datetime, day_of_week } = getKSTNow();
  return NextResponse.json({ datetime, day_of_week });
}
