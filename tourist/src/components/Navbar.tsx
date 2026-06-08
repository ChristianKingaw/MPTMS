"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  if (!user) return null;

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  const linkClass = (path: string) =>
    `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
      pathname === path || pathname.startsWith(path + "/")
        ? "bg-emerald-700 text-white"
        : "text-emerald-100 hover:bg-emerald-700 hover:text-white"
    }`;

  return (
    <nav className="bg-emerald-800 shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-1">
            <Link href="/" className="flex-shrink-0 text-white font-bold text-lg mr-4">
              MPTMS
            </Link>
            <Link href="/" className={linkClass("/")}>
              Home
            </Link>
            <Link href="/spots" className={linkClass("/spots")}>
              Spots
            </Link>
            <Link href="/bookings" className={linkClass("/bookings")}>
              My Bookings
            </Link>
          </div>
          <div className="flex items-center space-x-3">
            <Link href="/profile" className={linkClass("/profile")}>
              {user.full_name}
            </Link>
            <button
              onClick={handleLogout}
              className="px-3 py-2 rounded-md text-sm font-medium text-emerald-100 hover:bg-emerald-700 hover:text-white transition-colors cursor-pointer"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}