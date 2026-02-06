export interface Musical {
  id: string;
  title: string;
  poster: string;
  location: string;
  startDateTime: string;
  endDateTime: string;
  price: number;
  createdAt: string;
}

export interface Seat {
  id: string;
  row: string;
  number: number;
  status: SeatStatus;
}

export interface Booking {
  id: string;
  reservationIds: number[];
  musicalId: string;
  musicalTitle: string;
  musicalPoster: string;
  location: string;
  startDateTime: string;
  seats: { row: string; number: number }[];
  peopleCount: number;
  totalPrice: number; 
  bookedAt: string;
  status: "confirmed" | "cancelled";
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  userId: number;
  email: string;
  nickName: string;
}

export interface User {
  userId: number;    // 백엔드 AuthResponse 기준이면 userId가 있음
  email: string;
  nickName: string;
}

// taken인 좌석만 백엔드에서 dto로 온다. 
export type SeatStatusResponseDto = {
  seatRow: string;
  seatColumn: number;
};


export type SortType = "popular" | "soonest" | "latest";
export type SeatStatus = "available" | "selected" | "taken";