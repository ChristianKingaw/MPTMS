"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/lib/api";
import type { Booking, PaginatedResponse } from "@/lib/types";

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  in_progress: "bg-purple-100 text-purple-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
  no_show: "bg-gray-100 text-gray-800",
};

const paymentColors: Record<string, string> = {
  unpaid: "bg-orange-100 text-orange-800",
  paid: "bg-green-100 text-green-800",
  refunded: "bg-gray-100 text-gray-800",
};

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/tourist/bookings")
      .then((res) => {
        const data = res.data as PaginatedResponse<Booking>;
        setBookings(data.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-700" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">My Bookings</h1>
      <p className="text-gray-500 mb-6">View and manage your tour bookings.</p>

      {bookings.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-500 mb-4">
            You haven&apos;t made any bookings yet.
          </p>
          <Link
            href="/"
            className="px-6 py-2.5 bg-emerald-700 text-white rounded-lg font-medium hover:bg-emerald-800 transition inline-block"
          >
            Browse Packages
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <Link
              key={booking.id}
              href={`/bookings/${booking.id}`}
              className="block bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition"
            >
              <div className="flex items-start justify-between flex-wrap gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-gray-800">
                      {booking.tour_package?.title || "Tour Package"}
                    </h3>
                    <span className="text-xs text-gray-400">
                      {booking.booking_ref}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    {new Date(booking.tour_date).toLocaleDateString("en-PH", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}{" "}
                    &middot; {booking.number_of_people} people
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[booking.status] || "bg-gray-100 text-gray-800"}`}
                  >
                    {booking.status.replace("_", " ")}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${paymentColors[booking.payment_status] || "bg-gray-100 text-gray-800"}`}
                  >
                    {booking.payment_status}
                  </span>
                </div>
              </div>
              <div className="mt-2 text-emerald-700 font-bold">
                &#8369;{parseFloat(booking.total_price).toFixed(2)}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}