"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth";
import {
  LayoutDashboard, MapPin, CalendarCheck, Users, BarChart3,
  Bell, UserCog, LogOut
} from "lucide-react";

const navItems = [
  { href: "/dashboard/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/spots/", label: "Tourist Spots", icon: MapPin },
  { href: "/bookings/", label: "Bookings", icon: CalendarCheck },
  { href: "/guides/", label: "Guides", icon: Users },
  { href: "/analytics/", label: "Analytics", icon: BarChart3 },
  { href: "/notifications/", label: "Notifications", icon: Bell },
  { href: "/users/", label: "Users", icon: UserCog },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { logout } = useAuth();

  return (
    <aside className="w-[var(--sidebar-width)] bg-gray-900 text-white flex flex-col fixed inset-y-0 left-0 z-40">
      <div className="h-[var(--header-height)] flex items-center gap-3 px-6 border-b border-gray-800">
        <MapPin className="w-7 h-7 text-blue-400 shrink-0" />
        <span className="font-bold text-lg truncate">MPTMS Admin</span>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? "bg-blue-600 text-white"
                  : "text-gray-300 hover:bg-gray-800 hover:text-white"
              }`}
            >
              <item.icon className="w-5 h-5 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-800">
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:bg-red-900/30 hover:text-red-400 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          Sign out
        </button>
      </div>
    </aside>
  );
}