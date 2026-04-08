"use client";

import Image from "next/image";
import { useState } from "react";
import type { RestaurantWithStatus } from "@/types/restaurant";

const CATEGORY_COLORS: Record<string, string> = {
  한식: "bg-red-100 text-red-700",
  양식: "bg-blue-100 text-blue-700",
  중식: "bg-yellow-100 text-yellow-700",
  일식: "bg-green-100 text-green-700",
  기타: "bg-gray-100 text-gray-700",
};

const STATUS_CONFIG = {
  영업중: { label: "영업 중", dot: "🟢", cls: "text-green-600" },
  브레이크타임: { label: "브레이크타임", dot: "🟡", cls: "text-yellow-600" },
  영업종료: { label: "영업 종료", dot: "🔴", cls: "text-red-500" },
} as const;

export default function RestaurantCard({ restaurant }: { restaurant: RestaurantWithStatus }) {
  const [imgError, setImgError] = useState(false);
  const statusCfg = STATUS_CONFIG[restaurant.status];
  const catColor = CATEGORY_COLORS[restaurant.category] ?? CATEGORY_COLORS["기타"];

  const todayHours = restaurant.today_hours;
  const hoursStr = todayHours
    ? `${todayHours.open} ~ ${todayHours.close}`
    : "휴무";
  const breakStr =
    todayHours?.break_start && todayHours?.break_end
      ? `${todayHours.break_start} ~ ${todayHours.break_end}`
      : null;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow duration-200 flex flex-col">
      {/* 이미지 */}
      <div className="relative w-full aspect-video bg-gray-100">
        {!imgError ? (
          <Image
            src={restaurant.image_url}
            alt={restaurant.name}
            fill
            className="object-cover"
            onError={() => setImgError(true)}
            unoptimized
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-gray-400">
            <span className="text-4xl">🍴</span>
            <span className="text-sm">{restaurant.name}</span>
          </div>
        )}
      </div>

      {/* 내용 */}
      <div className="p-4 flex flex-col gap-2 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-bold text-gray-900 text-base leading-tight">{restaurant.name}</h3>
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full shrink-0 ${catColor}`}>
            {restaurant.category}
          </span>
        </div>

        {/* 영업 상태 */}
        <p className={`text-sm font-semibold ${statusCfg.cls}`}>
          {statusCfg.dot} {statusCfg.label}
        </p>

        {/* 영업시간 */}
        <div className="text-xs text-gray-500 space-y-0.5 mt-auto pt-2 border-t border-gray-50">
          <p>
            <span className="font-medium text-gray-600">오늘 영업 </span>
            {hoursStr}
          </p>
          {breakStr && (
            <p>
              <span className="font-medium text-gray-600">브레이크 </span>
              {breakStr}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
