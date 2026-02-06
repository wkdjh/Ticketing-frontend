"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, TrendingUp, Clock, Users } from "lucide-react";
import type { Musical } from "@/lib/types";

interface PerformanceCardProps {
  musical: Musical;
  onBook: (musical: Musical) => void;
}

export function PerformanceCard({ musical, onBook }: PerformanceCardProps) {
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

  const getDaysUntil = (dateStr: string) => {
    const today = new Date();
    const date = new Date(dateStr);
    const diff = Math.ceil((date.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const daysUntil = getDaysUntil(musical.startDateTime);

  return (
    <Card className="group overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 bg-card">
      <div className="flex flex-col sm:flex-row">
        {/* 포스터 이미지 */}
        <div className="relative w-full sm:w-48 md:w-56 aspect-[3/4] sm:aspect-auto sm:h-72 flex-shrink-0 overflow-hidden">
          <Image
            src={musical.poster || "/placeholder.svg"}
            alt={musical.title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, 224px"
          />
          {daysUntil > 0 && daysUntil <= 7 && (
            <div className="absolute top-3 left-3">
              <Badge variant="destructive" className="gap-1">
                <Clock className="h-3 w-3" />
                D-{daysUntil}
              </Badge>
            </div>
          )}
          {/* <div className="absolute top-3 right-3">
            <Badge variant="secondary" className="gap-1 bg-card/90 backdrop-blur-sm">
              <TrendingUp className="h-3 w-3" />
              {musical.popularity}%
            </Badge>
          </div> */}
        </div>

        {/* 공연 정보 */}
        <CardContent className="flex-1 p-5 flex flex-col justify-between">
          <div className="space-y-4">
            {/* 제목 */}
            <div>
              <h3 className="text-xl font-bold text-foreground mb-1 line-clamp-2 text-balance">
                {musical.title}
              </h3>
              <p className="text-sm text-muted-foreground">뮤지컬</p>
            </div>

            {/* 상세 정보 */}
            <div className="space-y-2.5">
              <div className="flex items-start gap-2 text-sm">
                <MapPin className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                <span className="text-foreground">{musical.location}</span>
              </div>
              <div className="flex items-start gap-2 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                <span className="text-foreground">
                  {formatDate(musical.startDateTime)} ~ {formatDate(musical.endDateTime)}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Users className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <span className="text-foreground">전체 관람가</span>
              </div>
            </div>
          </div>

          {/* 가격 및 예매 버튼 */}
          <div className="flex items-center justify-between mt-5 pt-4 border-t border-border">
            <div>
              <p className="text-xs text-muted-foreground">티켓 가격</p>
              <p className="text-xl font-bold text-primary">
                {formatPrice(musical.price)}
                <span className="text-sm font-normal text-muted-foreground ml-1">원</span>
              </p>
            </div>
            <Button onClick={() => onBook(musical)} size="lg" className="px-6">
              예매하기
            </Button>
          </div>
        </CardContent>
      </div>
    </Card>
  );
}
