"use client";

import { useEffect, useState } from "react";
import { getBookings } from "@/lib/api";
import { Booking } from "@/lib/types";
import Link from "next/link";
import { Eye } from "lucide-react";

const STATUS_CLASS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  confirmed: "bg-blue-100 text-blue-700",
  in_progress: "bg-orange-100 text-orange-700",
  completed: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    setLoading(true);
    getBookings(page)
      .then((res) => { setBookings(res.data); setTotalPages(res.meta.last_page); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [page]);

  const formatDate = (d: string) => new Date(d).toLocaleDateString("en-PH", { year: "numeric", month: "short", day: "numeric" });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Bookings</h2>
        <p className="text-sm text-gray-500 mt-1">Manage all booking records</p>
      </div>

      {loading ? (
        <div className="text-gray-400 animate-pulse">Loading...</div>
      ) : (
        <>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="text-left px-6 py-3 font-medium">Ref</th>
                  <th className="text-left px-6 py-3 font-medium">Customer</th>
                  <th className="text-left px-6 py-3 font-medium hidden md:table-cell">Package</th>
                  <th className="text-left px-6 py-3 font-medium hidden lg:table-cell">Tour Date</th>
                  <th className="text-left px-6 py-3 font-medium">Amount</th>
                  <th className="text-left px-6 py-3 font-medium">Status</th>
                  <th className="text-right px-6 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-mono text-xs text-gray-600">{b.booking_ref}</td>
                    <td className="px-6 py-4 font-medium text-gray-900">{b.user?.full_name ?? "—"}</td>
                    <td className="px-6 py-4 text-gray-500 hidden md:table-cell max-w-[200px] truncate">{b.tour_package?.title ?? "—"}</td>
                    <td className="px-6 py-4 text-gray-500 hidden lg:table-cell">{formatDate(b.tour_date)}</td>
                    <td className="px-6 py-4 font-medium">₱{b.total_price.toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_CLASS[b.status] || "bg-gray-100 text-gray-500"}`}>
                        {b.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link href={`/bookings/${b.id}/`} className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 text-sm font-medium">
                        <Eye className="w-4 h-4" /> View
                      </Link>
                    </td>
                  </tr>
                ))}
                {bookings.length === 0 && (
                  <tr><td colSpan={7} className="px-6 py-12 text-center text-gray-400">No bookings yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="px-3 py-1.5 text-sm rounded-lg border disabled:opacity-30">Prev</button>
              <span className="text-sm text-gray-500">Page {page} of {totalPages}</span>
              <button disabled={page >= totalPages} onClick={() => setPage(page + 1)} className="px-3 py-1.5 text-sm rounded-lg border disabled:opacity-30">Next</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}