"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Dialog, DialogContent } from "@/components/ui/dialog";


import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookingList } from "@/components/mypage/booking-list";
import type { Booking } from "@/lib/types";
import { ArrowLeft, Ticket, CheckCircle2, Ban } from "lucide-react";

// ✅ 너 프로젝트에 이미 있는 Api 함수 사용
import { Api } from "@/lib/api"; // api.getMyReservations / api.cancelReservation 있는 객체라고 가정

type ApiResponse<T> = { message: string; data: T };

function getAccessToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("accessToken");
}

export default function MyPage() {
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [activeTab, setActiveTab] = useState("confirmed");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);
  const [cancelDoneOpen, setCancelDoneOpen] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [cancelLoading, setCancelLoading] = useState(false);



  // [선택 추가] 금액 포맷 (여기! BookingCard에 있던 거랑 동일)
  const formatPrice = (price: number) => price.toLocaleString("ko-KR");
  const formatSeats = (b: Booking) => b.seats.map((s) => `${s.row}${s.number}`).join(", ");
  
  const fetchBookings = async () => {
    setLoading(true);
    setErrorMsg("");

    const token = getAccessToken();
    if (!token) {
      router.replace("/login");
      return;
    }

    try {
      // GET /show/myList -> { message, data }
      // api.getMyReservations() 내부에서 request()를 쓰고 있다면
      const res = await Api.getMyReservations(); //  인자 0개
      const list = Array.isArray(res.data) ? res.data : [];
      setBookings(list.map(toBooking));
    } catch (e: any) {
      // request()가 throw 할 수 있어서 방어
      if (e?.status === 401) {
        localStorage.removeItem("accessToken");
        router.replace("/login");
        return;
      }
      setErrorMsg("예매 목록을 불러오지 못했습니다.");
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCancel = (bookingId: string) => {
    const target = bookings.find((b) => b.id === bookingId) ?? null;
    setCancelTarget(target);
    setCancelConfirmOpen(true);
  };

  const confirmCancel = async () => {
  if (!cancelTarget) return;

  setCancelLoading(true);
  try {
    await Api.cancelReservation(cancelTarget.reservationIds);

    setCancelConfirmOpen(false);
    setCancelDoneOpen(true);

    await fetchBookings();
  } catch (e: any) {
    if (e?.status === 401) {
      localStorage.removeItem("accessToken");
      router.replace("/login");
      return;
    }
    toast.error("취소에 실패했습니다.");
  } finally {
    setCancelLoading(false);
  }
};


  const confirmedBookings = bookings.filter((b) => b.status === "confirmed");
  // const cancelledBookings = bookings.filter((b) => b.status === "cancelled");

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <h1 className="text-xl font-bold text-foreground">마이페이지</h1>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {loading && <div className="mb-4 text-sm text-muted-foreground">불러오는 중...</div>}
        {errorMsg && <div className="mb-4 text-sm text-red-500">{errorMsg}</div>}

        <Tabs value="confirmed" className="space-y-6">
  <TabsList className="grid w-full max-w-md grid-cols-1">
    <TabsTrigger value="confirmed" className="gap-2">
      <Ticket className="h-4 w-4" />
      예매 내역
      {confirmedBookings.length > 0 && (
        <span className="ml-1 px-2 py-0.5 text-xs bg-primary text-primary-foreground rounded-full">
          {confirmedBookings.length}
        </span>
      )}
    </TabsTrigger>
  </TabsList>

  <TabsContent value="confirmed" className="mt-6">
    <BookingList
      bookings={confirmedBookings}
      onCancel={handleCancel}
      emptyMessage="예매 내역이 없습니다."
      showCancelButton
    />
  </TabsContent>
</Tabs>

      </main>
       <Dialog open={cancelConfirmOpen} onOpenChange={setCancelConfirmOpen}>
        <DialogContent className="sm:max-w-md">
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Ban className="w-16 h-16 text-destructive mb-4" />
            <h2 className="text-2xl font-bold text-foreground mb-2">
              예매를 취소하시겠습니까?
            </h2>

            <p className="text-muted-foreground mb-2">
              취소 후에는 되돌릴 수 없습니다.
            </p>

            {/* ✅ (선택) 공연 정보 표시 */}
            {cancelTarget && (
              <>
                <p className="text-muted-foreground mb-2">
                  {cancelTarget.musicalTitle} - {cancelTarget.peopleCount}석
                </p>

                <p className="text-sm text-muted-foreground mb-4">
                  취소 좌석: {formatSeats(cancelTarget)}
                </p>

                <p className="text-lg font-semibold text-primary mb-6">
                  환불 금액: {formatPrice(cancelTarget.totalPrice)}원
                </p>
              </>
            )}

            <div className="flex gap-3">
              <Button
                variant="outline"
                size="lg"
                onClick={() => setCancelConfirmOpen(false)}
                disabled={cancelLoading}
              >
                아니오
              </Button>
              <Button
                size="lg"
                onClick={confirmCancel}
                disabled={cancelLoading}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {cancelLoading ? "취소 중..." : "예, 취소"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* ✅ [추가 JSX 2/2] 취소 완료 Dialog (여기! 취소 확인 Dialog 바로 아래) */}
      <Dialog
        open={cancelDoneOpen}
        onOpenChange={(open) => {
          setCancelDoneOpen(open);
          if (!open) setCancelTarget(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <CheckCircle2 className="w-16 h-16 text-green-500 mb-4" />
            <h2 className="text-2xl font-bold text-foreground mb-2">
              예매가 취소되었습니다
            </h2>

            {/* (선택) 공연 정보 표시 */}
            {cancelTarget && (
              <>
                <p className="text-muted-foreground mb-2">
                  {cancelTarget.musicalTitle} - {cancelTarget.peopleCount}석
                </p>

                {/* ✅ 취소 좌석 표시 (A5, A6...) */}
                <p className="text-sm text-muted-foreground mb-4">
                  취소 좌석: {formatSeats(cancelTarget)}
                </p>

                <p className="text-lg font-semibold text-primary mb-6">
                  환불 금액: {formatPrice(cancelTarget.totalPrice)}원
                </p>
              </>
            )}

            <Button
              onClick={() => {
                setCancelDoneOpen(false);
                setCancelTarget(null);
              }}
              size="lg"
            >
              확인
            </Button>
          </div>
        </DialogContent>
      </Dialog>       
    </div>
  );
}

/**
 * ⚠️ MyReservedResponse -> Booking 변환
 * 아래는 템플릿. 너 MyReservedResponse 필드명에 맞게 매핑만 고치면 됨.
 */
function toBooking(dto: any): Booking {
  const reservationIds: number[] = Array.isArray(dto.reservationIds)
  ? (dto.reservationIds as unknown[])
      .map((x) => Number(x))
      .filter((n: number) => !Number.isNaN(n))
  : [];

  return {
    id: String(reservationIds[0] ?? ""),
    reservationIds, 
    musicalId: String(dto.musicalId ?? dto.showId ?? dto.mid ?? ""),
    musicalTitle: dto.title ?? dto.musicalTitle ?? dto.showTitle ?? "공연",
    musicalPoster: dto.posterURL ?? dto.musicalPoster ?? dto.posterUrl ?? "",
    location: dto.location ?? dto.place ?? "",
    startDateTime: dto.startDateTime ?? dto.showDateTime ?? dto.date ?? "",
    seats: Array.isArray(dto.seats)
      ? dto.seats.map((s: any) => ({
          row: String(s.row ?? s.seatRow ?? ""),
          number: Number(s.number ?? s.seatColumn ?? 0),
        }))
      : [],
    peopleCount: Number(dto.peopleCount ?? 1),
    totalPrice: Number(dto.totalPrice ?? dto.price ?? 0),
    bookedAt: dto.bookedAt ?? dto.createdAt ?? "",
    status:
      String(dto.status).toLowerCase().includes("cancel")
        ? "cancelled"
        : "confirmed",
  };
}
