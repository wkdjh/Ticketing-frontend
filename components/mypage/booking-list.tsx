"use client";

import { BookingCard } from "@/components/mypage/booking-card";
import type { Booking } from "@/lib/types";
import { Ticket } from "lucide-react";

interface BookingListProps {
  bookings: Booking[];
  onCancel?: (bookingId: string) => void;
  emptyMessage: string;
  showCancelButton?: boolean;
}

export function BookingList({
  bookings,
  onCancel,
  emptyMessage,
  showCancelButton = true,
}: BookingListProps) {
  if (bookings.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <Ticket className="h-12 w-12 text-muted-foreground/50 mb-4" />
        <p className="text-muted-foreground">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {bookings.map((booking) => (
        <BookingCard
          key={booking.id}
          booking={booking}
          onCancel={onCancel}
          showCancelButton={showCancelButton}
        />
      ))}
    </div>
  );
}
