export type DayKey = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

export interface DayHours {
  open: string;
  close: string;
  break_start: string | null;
  break_end: string | null;
}

export type WeekHours = {
  [K in DayKey]?: DayHours | null;
};

export interface Restaurant {
  id: number;
  name: string;
  category: string;
  image_url: string;
  weight: number;
  hours: WeekHours;
}

export type StatusType = "영업중" | "브레이크타임" | "영업종료";

export interface RestaurantWithStatus extends Restaurant {
  status: StatusType;
  today_hours: DayHours | null;
}
