"use client";
import type { SeatStatusResponseDto } from "@/lib/types";
import { useEffect, useState, useMemo, useCallback } from "react";
import Image from "next/image";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SeatSelector } from "@/components/booking/seat-selector";
// import { addBooking } from "@/lib/store";
import type { Musical, Seat, SeatStatus, Booking } from "@/lib/types";
import { Calendar, MapPin, CheckCircle2 } from "lucide-react";
import { Api } from "@/lib/api"; 

interface BookingModalProps {
  musical: Musical;
  isOpen: boolean;
  onClose: () => void;
}

export function BookingModal({ musical, isOpen, onClose }: BookingModalProps) {
  const [peopleCount, setPeopleCount] = useState(1);
  const [bookingComplete, setBookingComplete] = useState(false);

  const [seats, setSeats] = useState<Seat[]>([]);
  const [loadingSeats, setLoadingSeats] = useState(false);
  const [seatError, setSeatError] = useState<string | null>(null);

  // ✅ 좌석 “기본판” 생성(전부 available) — 랜덤 taken 제거
  const generateSeats = useCallback((): Seat[] => {
    const rows = ["A", "B", "C", "D", "E", "F"];
    const seatsPerRow = 8;
    const result: Seat[] = [];
    
    rows.forEach((row) => {
      for (let i = 1; i <= seatsPerRow; i++) {
        const status: SeatStatus = "available";
        
        result.push({
          id: `${row}-${i}`,
          row,
          number: i,
          status,
        });
      }
    });

    return result;
  }, []);

  // ✅ 모달 열릴 때 + musical 바뀔 때: 서버에서 “예약된 좌석”을 받아서 taken 처리
  useEffect(() => {
    if (!isOpen) return;

    const fetchReservedSeats = async () => {
      try {
        setLoadingSeats(true);
        setSeatError(null);

        // 1) 기본 좌석판 생성
        const base = generateSeats();

        // 2) 서버에서 예약된 좌석 가져오기
        //    (함수/파라미터는 너 백엔드에 맞게 조정)
        const takenList = await Api.getReservedSeats({ showId: Number(musical.id) });
        const takenSet = new Set(takenList.map((r) => `${r.seatRow}-${r.seatColumn}`));


        // 3) taken 반영
        const taken: SeatStatus = "taken";
        
        const merged = base.map((s) =>
          takenSet.has(`${s.row}-${s.number}`)
            ? { ...s, status: taken}
            : s
        );

        setSeats(merged);
      } catch (e) {
        setSeatError(
          e instanceof Error ? e.message : "좌석 정보를 불러오지 못했습니다."
        );
        // 실패 시라도 기본 좌석 보여주기
        setSeats(generateSeats());
      } finally {
        setLoadingSeats(false);
      }
    };

    fetchReservedSeats();
  }, [isOpen, musical.id, musical.startDateTime, generateSeats]);

  const selectedSeats = useMemo(
    () => seats.filter((s) => s.status === "selected"),
    [seats]
  );

  const handleSeatClick = (seatId: string) => {
  setSeats((prev) =>
    prev.map((seat) => {
      if (seat.id !== seatId) return seat;

      // ✅ taken 좌석은 클릭 무시
      if (seat.status === "taken") return seat;

      const nextStatus: SeatStatus =
        seat.status === "selected" ? "available" : "selected";

      return { ...seat, status: nextStatus };
    })
  );
};


  const handlePeopleCountChange = (value: string) => {
    const newCount = parseInt(value, 10);
    setPeopleCount(newCount);

    if (selectedSeats.length > newCount) {
      const seatsToDeselect = selectedSeats.slice(newCount);

      const available: SeatStatus = "available";

      setSeats((prev) =>
        prev.map((seat) =>
          seatsToDeselect.some((s) => s.id === seat.id)
            ? { ...seat, status: available }
            : seat
        )
      );
    }
  };

  const totalPrice = selectedSeats.length * musical.price;

  const handleBooking = async () => {
    if (selectedSeats.length === 0) return;

    try {
      // 한 번에 1좌석만 예매하는 API면 selectedSeats[0]만 보내고
      // 여러 좌석이면 백엔드가 배열을 받게 설계하거나 반복 호출해야 함.
      // 우선 “여러 좌석 반복 호출” 버전(백엔드가 단건 예약일 때 안전)
      for (const s of selectedSeats) {
        await Api.reserve({
          mid: musical.id,
          // 날짜 기반이면 scheduleId를 보내는 게 정석(없다면 startDateTime 보내도록 백엔드/DTO 맞추기)
          //startDateTime: musical.startDateTime,
          seatRow: s.row,
          seatColumn: s.number,
        } as any);
      }

      // ✅ 예약 완료 처리 + 좌석을 taken으로 바꿔 UI 동기화
      const taken: SeatStatus = "taken";
      
      setSeats((prev) =>
        prev.map((seat) =>
          selectedSeats.some((s) => s.id === seat.id)
            ? { ...seat, status: taken }
            : seat
        )
      );

      setBookingComplete(true);
    } catch (e) {
      alert(
        e instanceof Error
          ? e.message
          : "예매에 실패했습니다. (이미 누가 먼저 예매했을 수 있어요)"
      );

      // 실패 시 서버에서 다시 좌석 조회해서 최신화하는 게 제일 안전
      // (원하면 여기서 fetchReservedSeats 재호출하도록 리팩토링 가능)
    }
  };

  const handleClose = () => {
    setBookingComplete(false);
    setSeats(generateSeats());
    setPeopleCount(1);
    onClose();
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatPrice = (price: number) => {
    return price.toLocaleString("ko-KR");
  };

  if (bookingComplete) {
    return (
      <Dialog open={isOpen} onOpenChange={handleClose}>
        <DialogContent className="sm:max-w-md">
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <CheckCircle2 className="w-16 h-16 text-green-500 mb-4" />
            <h2 className="text-2xl font-bold text-foreground mb-2">
              예매가 완료되었습니다
            </h2>
            {/* <p className="text-muted-foreground mb-6">
              {musical.title} - {selectedSeats.length}석
            </p>
            <p className="text-lg font-semibold text-primary mb-6">
              총 결제 금액: {formatPrice(totalPrice)}원
            </p> */}
          
            <Button onClick={handleClose} size="lg">
              확인
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">공연 예매</DialogTitle>
        </DialogHeader>

        <div className="grid md:grid-cols-[280px,1fr] gap-6 mt-4">
          {/* 공연 정보 카드 */}
          <div className="space-y-4">
            <div className="relative aspect-[3/4] rounded-lg overflow-hidden">
              <Image
                src={musical.poster || "/placeholder.svg"}
                alt={musical.title}
                fill
                className="object-cover"
              />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-bold text-foreground">
                {musical.title}
              </h3>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4" />
                {musical.location}
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                {formatDate(musical.startDateTime)}
              </div>
              <p className="text-primary font-semibold">
                {formatPrice(musical.price)}원 / 1인
              </p>
            </div>
          </div>

          {/* 좌석 선택 및 결제 */}
          <div className="space-y-6">
            <div className="space-y-3">
              <Label htmlFor="people-count" className="text-base font-medium">
                인원 선택
              </Label>
              <Select
                value={peopleCount.toString()}
                onValueChange={handlePeopleCountChange}
              >
                <SelectTrigger id="people-count" className="w-full">
                  <SelectValue placeholder="인원 선택" />
                </SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4, 5, 6].map((num) => (
                    <SelectItem key={num} value={num.toString()}>
                      {num}명
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <Label className="text-base font-medium">
                좌석 선택 ({selectedSeats.length}/{peopleCount})
              </Label>
              <div className="border border-border rounded-lg p-4 bg-card">
                <SeatSelector
                  seats={seats}
                  onSeatClick={handleSeatClick}
                  maxSeats={peopleCount}
                  selectedCount={selectedSeats.length}
                />
              </div>
            </div>

            {selectedSeats.length > 0 && (
              <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">선택 좌석</span>
                  <span className="font-medium">
                    {selectedSeats
                      .map((s) => `${s.row}${s.number}`)
                      .join(", ")}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    {formatPrice(musical.price)}원 x {selectedSeats.length}석
                  </span>
                  <span className="font-bold text-lg text-primary">
                    {formatPrice(totalPrice)}원
                  </span>
                </div>
              </div>
            )}

            <Button
              onClick={handleBooking}
              disabled={selectedSeats.length === 0}
              className="w-full"
              size="lg"
            >
              {selectedSeats.length > 0
                ? `${formatPrice(totalPrice)}원 결제하기`
                : "좌석을 선택해주세요"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
