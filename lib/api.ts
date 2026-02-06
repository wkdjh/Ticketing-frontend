import axios, { AxiosInstance, AxiosRequestConfig } from "axios";
import type { ApiResponse, User } from "@/lib/types";
import type { SeatStatusResponseDto } from "@/lib/types";


/**
 * ✅ baseURL만 네 환경에 맞게 바꿔주면 됨
 * - 로컬: http://localhost:8080
 * - 배포: https://api.your-domain.com
 */
const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

/** 공통 axios 인스턴스 */
function createClient(): AxiosInstance {
  const client = axios.create({
    baseURL: BASE_URL,
    headers: { "Content-Type": "application/json" },
    withCredentials: true, // 쿠키 인증 쓰면 true 유지. (안 쓰면 지워도 됨)
  });
  console.log("[axios] baseURL =", client.defaults.baseURL);

  // ✅ Authorization 자동 첨부 (localStorage에 accessToken 저장한다고 가정)
  client.interceptors.request.use((config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("accessToken");
      if (token) {
        config.headers = config.headers ?? {};
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  });

  return client;
}

const http = createClient();

/**
 * =========================
 * (선택) 네 ApiResponse 래퍼 형태 대응
 * ApiResponse<T> = { message: string, data: T, ... } 이런 구조라고 가정
 * 실제 필드명이 다르면 여기만 바꾸면 전체가 맞춰짐
 * =========================
 */
// export type ApiResponse<T> = {
//   message: string;
//   data: T;
//   // statusCode?: number; // 필요하면 추가
// };

/**
 * =========================
 * 타입은 네 프로젝트 lib/types.ts랑 맞춰서 쓰면 더 좋음.
 * 여기서는 일단 unknown/any 대신 최소한의 형태만 잡아둠.
 * =========================
 */
export type SortParam = string; // ex) "latest" | "popular" ... 실제 SortType에 맞게 좁히면 좋음

// DTO 타입들(필요하면 너 DTO 필드 알려주면 정확히 잡아줄게)
export type GetShowResponseDto = any;

export type MyReservedResponse = any;
export type MyReservationDetailResponse = any;

export type SignUpRequest = any;
export type LoginRequest = any;

export type AuthResponse = any;

export type ReservationRequestDto = {
  mid: number;          // musical/show id로 보임 (너 코드에서 mid 사용)
  seatRow: string;      // char 대신 프론트에서는 string 1글자 추천
  seatColumn: number;
};

export type ReservationResponseDto = {
  reservationId: number;
};

export type ReservedSeatDto = { seatRow: string; seatColumn: number };

/**
 * =========================
 * 공통 요청 헬퍼 (선택)
 * =========================
 */
async function request<T>(config: AxiosRequestConfig): Promise<T> {
  const res = await http.request<T>(config);
  return res.data;
}

/**
 * =========================
 * ✅ 여기부터가 "필요한 API 전부"
 * =========================
 */
export const Api = {
  /**
   * [공연 리스트]
   * GET /show/musical?sort=xxx
   * ResponseEntity<List<GetShowResponseDto>>
   */
  async getShows(sort: SortParam) {
    return request<GetShowResponseDto[]>({
      method: "GET",
      url: "/show/musical",
      params: { sort },
    });
  },

  /**
   * [마이페이지 - 내 예매 목록]
   * GET /show/myList
   * ResponseEntity<ApiResponse<List<MyReservedResponse>>>
   */
  async getMyReservations() {
    const res = await request<ApiResponse<MyReservedResponse[]>>({
      method: "GET",
      url: "/show/myList",
    });
    return res; // { message, data }
    // 프론트에서 데이터만 쓰고 싶으면 return res.data;
  },

  /**
   * [마이페이지 - 특정 공연(showId)의 예매 상세]
   * GET /show/myList/{showId}
   * ResponseEntity<ApiResponse<List<MyReservationDetailResponse>>>
   */
  async getMyReservationsByShow(showId: number) {
    const res = await request<ApiResponse<MyReservationDetailResponse[]>>({
      method: "GET",
      url: `/show/myList/${showId}`,
    });
    return res;
  },

  /**
   * [회원가입]
   * POST /show/auth/signup
   * ResponseEntity<Void>
   */
  async signup(body: SignUpRequest) {
    return request<void>({
      method: "POST",
      url: "/show/auth/signup",
      data: body,
    });
  },

  /**
   * [로그인]
   * POST /show/auth/login
   * ResponseEntity<ApiResponse<AuthResponse>>
   */
  async login(body: LoginRequest) {
    const res = await request<ApiResponse<AuthResponse>>({
      method: "POST",
      url: "/show/auth/login",
      data: body,
    });
    return res;
    // 만약 authResponse 안에 accessToken이 있다면 여기서 localStorage 저장까지 해도 됨:
    // if (typeof window !== "undefined") localStorage.setItem("accessToken", res.data.accessToken);
  },

  /**
   * [내 정보 조회]
   * GET /show/auth/me
   * ResponseEntity<ApiResponse<User>>
   */
  async me() {
    return request<ApiResponse<User>>({
      method: "GET",
      url: "/show/auth/me",
    });
  },

  /**
   * [공연 예매]
   * POST /show/reservations
   * ResponseEntity<ReservationResponseDto>
   *
   * 이 API는 @AuthenticationPrincipal을 쓰니까
   * Authorization 헤더(JWT) 또는 쿠키 세션이 있어야 함
   */
  async reserve(body: ReservationRequestDto) {
    return request<ReservationResponseDto>({
      method: "POST",
      url: "/show/reservations",
      data: body,
    });
  },
  /**
   * [공연 좌석 정보 조회]
   * 예매하기 모달 누른 후 좌석 정보를 표현하기 위함
   */
  async getReservedSeats(params: { showId: number }): Promise<SeatStatusResponseDto[]> {
  const res = await request<ApiResponse<SeatStatusResponseDto[]>>({
    method: "GET",
    url: "/show/reservations/seats",
    params,
  });

  return Array.isArray(res.data) ? res.data : [];
}
,

  /**
   * [예매 취소]
   * DELETE /show/reservations/{reservationId}
   * ResponseEntity<Void> (204 No Content)
   */
  async cancelReservation(reservationIds: number[]) {
  return request<void>({
    method: "DELETE",
    url: "/show/reservations",
    data: {
      reservationIds,
    },
  });
}
};
