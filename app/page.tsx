"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/main/header";
import { FilterTabs } from "@/components/main/filter-tabs";
import { PerformanceCard } from "@/components/main/performance-card";
import { BookingModal } from "@/components/booking/booking-modal";
import { Api } from "@/lib/api";
import type { Musical, SortType } from "@/lib/types";

export default function HomePage() {
  const router = useRouter();
  
  const [activeSort, setActiveSort] = useState<SortType>("popular");
  const [selectedMusical, setSelectedMusical] = useState<Musical | null>(null);
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  // ✅ 백엔드에서 정렬된 데이터 그대로 받기
  const [musicals, setMusicals] = useState<Musical[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ✅ activeSort가 바뀔 때마다 백엔드에 다시 요청 (정렬은 서버가 책임)
  useEffect(() => {
  const fetchShows = async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await Api.getShows(activeSort);

      setMusicals(data); // 서버가 이미 정렬 완료
    } catch (e: any) {
      setError(
        e?.response?.data?.message ||
          e?.message ||
          "공연 목록을 불러오지 못했습니다."
      );
    } finally {
      setLoading(false);
    }
  };

  fetchShows();
}, [activeSort]);

  const handleBook = (musical: Musical) => {
    const token =
      typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;

    if (!token) {
      // 로그인 후 다시 돌아오고 싶으면 쿼리로 returnUrl 넘길 수도 있음
      router.push("/login");
      return;
    }

    setSelectedMusical(musical);
    setIsBookingOpen(true);
  };

  const handleCloseBooking = () => {
    setIsBookingOpen(false);
    setSelectedMusical(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
        <section className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2 text-balance">
            공연 예매
          </h1>
          <p className="text-muted-foreground mb-6">
            다양한 뮤지컬과 공연을 만나보세요
          </p>
          <FilterTabs activeSort={activeSort} onSortChange={setActiveSort} />
        </section>

        {loading && (
          <div className="text-muted-foreground">공연 목록 불러오는 중...</div>
        )}
        {error && <div className="text-red-500">{error}</div>}

        {!loading && !error && (
          <section className="space-y-6">
            {musicals.map((musical) => (
              <PerformanceCard
                key={musical.id}
                musical={musical}
                onBook={handleBook}
              />
            ))}
          </section>
        )}
      </main>

      {selectedMusical && (
        <BookingModal
          musical={selectedMusical}
          isOpen={isBookingOpen}
          onClose={handleCloseBooking}
        />
      )}
    </div>
  );
}
