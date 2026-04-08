"use client";

interface RecommendButtonProps {
  onClick: () => void;
  loading: boolean;
}

export default function RecommendButton({ onClick, loading }: RecommendButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      className="flex items-center gap-3 px-10 py-5 bg-orange-500 hover:bg-orange-600 active:scale-95 disabled:bg-orange-300 text-white text-xl font-bold rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200 select-none"
    >
      <span className="text-2xl">🍽️</span>
      {loading ? "추천 중..." : "추천받기"}
    </button>
  );
}
