"use client";
import { Trophy, Menu } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { UserDropdown } from "./user-dropdown";
import { ThemeToggle } from "./theme-toggle";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./ui/sheet";
import { Sport } from "@/app/dashboard/page";

interface NavbarProps {
  current: string;
}

export function Navbar({ current }: NavbarProps) {
  const router = useRouter();
  const [email, setEmail] = useState(() =>
    typeof window === 'undefined' ? '' : (sessionStorage.getItem('userEmail') || '')
  );
  const [isOpen, setIsOpen] = useState(false);
  const searchParams = useSearchParams();
  const sport: Sport = searchParams.get('sport') === 'cbb' ? 'cbb' : 'cfb';

  useEffect(() => {
    let cancelled = false;
    const forceLogoutAndRedirect = async () => {
      sessionStorage.removeItem('userEmail');
      if (!cancelled) {
        setEmail('');
      }
      try {
        await fetch('/api/auth/logout', { method: 'POST' });
      } catch {
        // Ignore network errors and still force user to login screen.
      } finally {
        if (!cancelled) {
          router.replace('/');
        }
      }
    };

    (async () => {
      try {
        const res = await fetch('/api/auth/me', { cache: 'no-store' });
        if (!res.ok && !cancelled) {
          await forceLogoutAndRedirect();
          return;
        }
        const data = await res.json();
        const freshEmail = data?.user?.email;
        if (!cancelled && typeof freshEmail === 'string' && freshEmail.length > 0) {
          setEmail(freshEmail);
          sessionStorage.setItem('userEmail', freshEmail);
        }
      } catch {
        if (!cancelled) {
          await forceLogoutAndRedirect();
        }
      }
    })();

    const handleStorage = () => {
      const nextEmail = sessionStorage.getItem('userEmail') || '';
      setEmail(nextEmail);
    };

    window.addEventListener('storage', handleStorage);
    return () => {
      cancelled = true;
      window.removeEventListener('storage', handleStorage);
    };
  }, [router]);

  const handleLogout = async () => {
    sessionStorage.removeItem('userEmail');
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
  };

    return(
      <nav className="bg-white dark:bg-gray-900 shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Desktop Layout */}
            <div className="hidden md:flex items-center gap-4">
              <div className="flex items-center gap-8">
                <Trophy className="w-8 h-8 text-yellow-500" />
                <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  Bracket-IQ
                </h1>
                <div className="flex gap-6">
                  <Link
                    href={`/dashboard?sport=${sport}`}
                    className={current === "dashboard" ? "text-blue-600 dark:text-blue-400 font-medium hover:text-blue-700 dark:hover:text-blue-300" : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"}
                  >
                    My Predictions
                  </Link>
                  <Link
                    href={`/leaderboard?sport=${sport}`}
                    className={current === "leaderboard" ? "text-blue-600 dark:text-blue-400 font-medium hover:text-blue-700 dark:hover:text-blue-300" : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"}
                  >
                    Leaderboard
                  </Link>
                </div>
              </div>
            </div>

            {/* Mobile Logo - Centered */}
            <div className="md:hidden flex-1 flex justify-center items-center gap-2">
              <Trophy className="w-6 h-6 text-yellow-500" />
              <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                Bracket-IQ
              </h1>
            </div>

            {/* Desktop User Dropdown */}
            <div className="hidden md:flex items-center gap-2">
              <ThemeToggle />
              <UserDropdown email={email} handleLogout={handleLogout} />
            </div>

            {/* Mobile Theme Toggle + Hamburger Menu */}
            <div className="md:hidden flex items-center">
              <ThemeToggle />
              <Sheet open={isOpen} onOpenChange={setIsOpen}>
                <SheetTrigger className="inline-flex items-center justify-center h-10 w-10 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                  <Menu className="h-6 w-6" />
                  <span className="sr-only">Toggle menu</span>
                </SheetTrigger>
                <SheetContent side="right" className="w-3/4 sm:max-w-sm">
                  <SheetHeader className="mb-6">
                    <SheetTitle className="flex items-center gap-2 text-lg font-semibold">
                      <Trophy className="w-6 h-6 text-yellow-500" />
                      Bracket-IQ
                    </SheetTitle>
                  </SheetHeader>
                  <div className="flex flex-col gap-6">
                    <Link
                      href={`/dashboard?sport=${sport}`}
                      onClick={() => setIsOpen(false)}
                      className={current === "dashboard" ? "text-blue-600 dark:text-blue-400 font-medium text-lg" : "text-gray-600 dark:text-gray-400 text-lg hover:text-gray-900 dark:hover:text-gray-100"}
                    >
                      My Predictions
                    </Link>
                    <Link
                      href={`/leaderboard?sport=${sport}`}
                      onClick={() => setIsOpen(false)}
                      className={current === "leaderboard" ? "text-blue-600 dark:text-blue-400 font-medium text-lg" : "text-gray-600 dark:text-gray-400 text-lg hover:text-gray-900 dark:hover:text-gray-100"}
                    >
                      Leaderboard
                    </Link>
                    <div className="pt-4 border-t">
                      <UserDropdown email={email} handleLogout={handleLogout} />
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </nav>
    )
}