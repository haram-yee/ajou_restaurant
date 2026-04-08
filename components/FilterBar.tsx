"use client";

const CATEGORIES = ["전체", "한식", "양식", "중식", "일식"] as const;
const STATUSES = ["영업중", "전체"] as const;

export type Category = (typeof CATEGORIES)[number];
export type StatusFilter = (typeof STATUSES)[number];

interface FilterBarProps {
  category: Category;
  status: StatusFilter;
  onCategoryChange: (c: Category) => void;
  onStatusChange: (s: StatusFilter) => void;
}

export default function FilterBar({
  category,
  status,
  onCategoryChange,
  onStatusChange,
}: FilterBarProps) {
  return (
    <div className="flex flex-wrap gap-4 items-center justify-center bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
      {/* 음식 종류 */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-sm font-medium text-gray-500 whitespace-nowrap">음식 종류</span>
        <div className="flex gap-1">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => onCategoryChange(c)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                category === c
                  ? "bg-orange-500 text-white shadow-sm"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="h-5 w-px bg-gray-200 hidden sm:block" />

      {/* 영업 상태 */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-sm font-medium text-gray-500 whitespace-nowrap">영업 상태</span>
        <div className="flex gap-1">
          {STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => onStatusChange(s)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                status === s
                  ? "bg-orange-500 text-white shadow-sm"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
