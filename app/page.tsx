"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import FilterBar, { type Category, type StatusFilter } from "@/components/FilterBar";
import RecommendButton from "@/components/RecommendButton";
import RestaurantCard from "@/components/RestaurantCard";
import RestaurantCardSkeleton from "@/components/RestaurantCardSkeleton";
import type { RestaurantWithStatus } from "@/types/restaurant";

export default function Home() {
  const [category, setCategory] = useState<Category>("전체");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("영업중");
  const [restaurants, setRestaurants] = useState<RestaurantWithStatus[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);

  const fetchRestaurants = useCallback(
    async (cat: Category, status: StatusFilter) => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ category: cat, status });
        const res = await fetch(`/api/recommend?${params}`);
        if (!res.ok) throw new Error("API 오류");
        const data: RestaurantWithStatus[] = await res.json();
        setRestaurants(data);
      } catch {
        setRestaurants([]);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const handleRecommend = useCallback(() => {
    setHasSearched(true);
    fetchRestaurants(category, statusFilter);
    setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  }, [category, statusFilter, fetchRestaurants]);

  // 필터 변경 시 이미 검색한 경우 자동 재조회
  useEffect(() => {
    if (hasSearched) {
      fetchRestaurants(category, statusFilter);
    }
  }, [category, statusFilter, hasSearched, fetchRestaurants]);

  return (
    <main className="min-h-screen bg-gradient-to-b from-orange-50 to-gray-50">
      {/* 헤더 */}
      <header className="bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-5 text-center">
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
            🏫 아주대 정문 맛집 추천
          </h1>
          <p className="text-sm text-gray-500 mt-1">지금 영업 중인 근처 맛집을 찾아드려요</p>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
        {/* 필터 바 */}
        <FilterBar
          category={category}
          status={statusFilter}
          onCategoryChange={(c) => setCategory(c)}
          onStatusChange={(s) => setStatusFilter(s)}
        />

        {/* 추천 버튼 */}
        <div className="flex justify-center">
          <RecommendButton onClick={handleRecommend} loading={loading} />
        </div>

        {/* 결과 영역 */}
        {(hasSearched || loading) && (
          <div ref={resultsRef} className="space-y-4">
            {/* 결과 헤더 */}
            {!loading && (
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-gray-800">
                  {restaurants.length > 0
                    ? `${restaurants.length}개 맛집을 찾았어요`
                    : "조건에 맞는 맛집이 없어요"}
                </h2>
                {restaurants.length > 0 && (
                  <span className="text-xs bg-orange-100 text-orange-600 font-semibold px-2 py-0.5 rounded-full">
                    {category !== "전체" ? category : "전체"} · {statusFilter}
                  </span>
                )}
              </div>
            )}

            {/* 스켈레톤 or 카드 그리드 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {loading
                ? Array.from({ length: 6 }).map((_, i) => <RestaurantCardSkeleton key={i} />)
                : restaurants.map((r) => <RestaurantCard key={r.id} restaurant={r} />)}
            </div>

            {/* 결과 없음 */}
            {!loading && restaurants.length === 0 && (
              <div className="text-center py-16 text-gray-400">
                <p className="text-5xl mb-4">😔</p>
                <p className="text-base font-medium">
                  {statusFilter === "영업중"
                    ? "지금 영업 중인 식당이 없어요. '전체'로 바꿔보세요."
                    : "해당 카테고리의 식당이 없어요."}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
