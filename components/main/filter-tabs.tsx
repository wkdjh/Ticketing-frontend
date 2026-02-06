"use client";

import React from "react"

import { Button } from "@/components/ui/button";
import { TrendingUp, Clock, Sparkles } from "lucide-react";
import type { SortType } from "@/lib/types";

interface FilterTabsProps {
  activeSort: SortType;
  onSortChange: (sort: SortType) => void;
}

const sortOptions: { value: SortType; label: string; icon: React.ReactNode }[] = [
  {
    value: "popular",
    label: "인기 많은 순",
    icon: <TrendingUp className="h-4 w-4" />,
  },
  {
    value: "soonest",
    label: "공연 임박 순",
    icon: <Clock className="h-4 w-4" />,
  },
  {
    value: "latest",
    label: "최신순",
    icon: <Sparkles className="h-4 w-4" />,
  },
];

export function FilterTabs({ activeSort, onSortChange }: FilterTabsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {sortOptions.map((option) => (
        <Button
          key={option.value}
          variant={activeSort === option.value ? "default" : "outline"}
          onClick={() => onSortChange(option.value)}
          className="gap-2"
          size="sm"
        >
          {option.icon}
          {option.label}
        </Button>
      ))}
    </div>
  );
}
