"use client";

import { cn } from "@/lib/utils";
import type { Seat } from "@/lib/types";

interface SeatSelectorProps {
  seats: Seat[];
  onSeatClick: (seatId: string) => void;
  maxSeats: number;
  selectedCount: number;
}

export function SeatSelector({
  seats,
  onSeatClick,
  maxSeats,
  selectedCount,
}: SeatSelectorProps) {
  const rows = ["A", "B", "C", "D", "E", "F"];
  const seatsPerRow = 8;

  const getSeatStatus = (seat: Seat) => {
    if (seat.status === "taken") return "taken";
    if (seat.status === "selected") return "selected";
    return "available";
  };

  const canSelectMore = selectedCount < maxSeats;

  return (
    <div className="space-y-4">
      {/* 무대 */}
      <div className="w-full py-3 bg-primary/10 rounded-lg text-center">
        <span className="text-sm font-medium text-primary">STAGE</span>
      </div>

      {/* 좌석 범례 */}
      <div className="flex justify-center gap-6 text-xs">
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded bg-emerald-200 border border-border" />
          <span className="text-muted-foreground">선택 가능</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded bg-primary" />
          <span className="text-muted-foreground">선택됨</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded bg-muted" />
          <span className="text-muted-foreground">예매 완료</span>
        </div>
      </div>

      {/* 좌석 그리드 */}
      <div className="space-y-2">
        {rows.map((row) => (
          <div key={row} className="flex items-center justify-center gap-1.5">
            <span className="w-6 text-center text-xs font-medium text-muted-foreground">
              {row}
            </span>
            <div className="flex gap-1.5">
              {Array.from({ length: seatsPerRow }, (_, i) => {
                const seatNumber = i + 1;
                const seat = seats.find(
                  (s) => s.row === row && s.number === seatNumber
                );
                if (!seat) return null;

                const status = getSeatStatus(seat);

                return (
                  <button
                    type="button"
                    key={seat.id}
                    onClick={() => {
                      if (status === "taken") return;
                      if (status === "available" && !canSelectMore) return;
                      onSeatClick(seat.id);
                    }}
                    disabled={status === "taken" || (status === "available" && !canSelectMore)}
                    className={cn(
                      "w-7 h-7 rounded text-xs font-medium transition-all duration-200",
                      status === "available" && canSelectMore && "bg-emerald-200 hover:bg-emerald-300 cursor-pointer text-emerald-900",
                      status === "available" && !canSelectMore && "bg-emerald-100 cursor-not-allowed text-emerald-400",
                      status === "selected" && "bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer",
                      status === "taken" && "bg-muted cursor-not-allowed text-muted-foreground"
                    )}
                  >
                    {seatNumber}
                  </button>
                );
              })}
            </div>
            <span className="w-6 text-center text-xs font-medium text-muted-foreground">
              {row}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
