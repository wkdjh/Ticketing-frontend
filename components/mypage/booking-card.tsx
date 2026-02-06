"use client";

import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Users, Armchair, Ban } from "lucide-react";
import type { Booking } from "@/lib/types";

interface BookingCardProps {
  booking: Booking;
  onCancel?: (bookingId: string) => void;
  showCancelButton?: boolean;
}

export function BookingCard({ booking, onCancel, showCancelButton = true }: BookingCardProps) {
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

  const isCancelled = booking.status === "cancelled";

  return (
    <Card className={`overflow-hidden transition-all ${isCancelled ? "opacity-70" : "hover:shadow-lg"}`}>
      <CardContent className="p-0">
        <div className="flex flex-col sm:flex-row">
          {/* 포스터 */}
          <div className="relative w-full sm:w-32 md:w-40 aspect-[3/4] sm:aspect-auto sm:h-48 flex-shrink-0">
            <Image
              src={booking.musicalPoster || "/placeholder.svg"}
              alt={booking.musicalTitle}
              fill
              className={`object-cover ${isCancelled ? "grayscale" : ""}`}
              sizes="(max-width: 640px) 100vw, 160px"
            />
            {isCancelled && (
              <div className="absolute inset-0 flex items-center justify-center bg-background/50">
                <Badge variant="destructive" className="gap-1">
                  <Ban className="h-3 w-3" />
                  취소됨
                </Badge>
              </div>
            )}
          </div>

          {/* 예매 정보 */}
          <div className="flex-1 p-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-lg font-bold text-foreground line-clamp-1">
                  {booking.musicalTitle}
                </h3>
                {!isCancelled && (
                  <Badge variant="secondary" className="flex-shrink-0">
                    예매 완료
                  </Badge>
                )}
              </div>

              <div className="space-y-1.5 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="h-4 w-4 flex-shrink-0" />
                  <span>{booking.location}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="h-4 w-4 flex-shrink-0" />
                  <span>{formatDate(booking.startDateTime)}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Users className="h-4 w-4 flex-shrink-0" />
                  <span>{booking.peopleCount}명</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Armchair className="h-4 w-4 flex-shrink-0" />
                  <span>
                    {booking.seats.map((s) => `${s.row}${s.number}`).join(", ")}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between mt-4 pt-3 border-t border-border">
              <div>
                <p className="text-xs text-muted-foreground">결제 금액</p>
                <p className={`text-lg font-bold ${isCancelled ? "text-muted-foreground line-through" : "text-primary"}`}>
                  {formatPrice(booking.totalPrice)}원
                </p>
              </div>
              {showCancelButton && !isCancelled && onCancel && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onCancel?.(booking.id);
                  }}
                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                >
                  예매 취소
                </Button>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
