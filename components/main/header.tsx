"use client";

import Link from "next/link";
import { useEffect, useState, useCallback } from "react";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { User, Ticket, LogIn, LogOut } from "lucide-react";
import { Api } from "@/lib/api";

type Me = { userId: number; email: string; nickName: string };

export function Header() {
  const pathname = usePathname();
  const [me, setMe] = useState<Me | null>(null);

  const refreshMe = useCallback(async () => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      setMe(null);
      return;
    }

    try {
      const res = await Api.me();

      // 1) AxiosResponse일 수도 있어서 1차 언랩
      const maybeAxios = (res as any)?.data ?? res;

      // 2) ApiResponse 형태라면 { success, message, data } 중 data가 유저
      //    혹시 Api.me()가 이미 data만 리턴하는 구조면 그대로 user로 사용
      const user: Me | null =
        (maybeAxios?.data?.nickName ? maybeAxios.data : null) ??
        (maybeAxios?.nickName ? maybeAxios : null);

      setMe(user);
    } catch {
      localStorage.removeItem("accessToken");
      setMe(null);
    }
  }, []);

  useEffect(() => {
    // 처음 + 라우트 이동 시 갱신
    refreshMe();
  }, [pathname, refreshMe]);

  useEffect(() => {
    // 같은 탭에서 로그인/로그아웃 후 즉시 반영하려고 이벤트 리스너 추가
    const onAuthChanged = () => refreshMe();

    // 다른 탭에서 localStorage 변경 감지
    const onStorage = (e: StorageEvent) => {
      if (e.key === "accessToken") refreshMe();
    };

    window.addEventListener("auth-changed", onAuthChanged);
    window.addEventListener("storage", onStorage);

    return () => {
      window.removeEventListener("auth-changed", onAuthChanged);
      window.removeEventListener("storage", onStorage);
    };
  }, [refreshMe]);

  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    setMe(null);

    // 같은 탭에서도 즉시 반영
    window.dispatchEvent(new Event("auth-changed"));
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Ticket className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold text-foreground">공연 예매</span>
          </Link>

          <nav className="flex items-center gap-3">
            {me ? (
              <>
                <span className="text-sm text-muted-foreground">
                  {me.nickName}님 환영합니다
                </span>

                <Link href="/mypage">
                  <Button variant="ghost" size="sm" className="gap-2">
                    <User className="h-4 w-4" />
                    마이페이지
                  </Button>
                </Link>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleLogout}
                  className="gap-2 bg-transparent"
                >
                  <LogOut className="h-4 w-4" />
                  로그아웃
                </Button>
              </>
            ) : (
              <Link href="/login">
                <Button size="sm" className="gap-2">
                  <LogIn className="h-4 w-4" />
                  로그인
                </Button>
              </Link>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
