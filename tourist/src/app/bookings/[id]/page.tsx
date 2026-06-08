"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import type { Booking } from "@/lib/types";
import QRDisplay from "@/components/QRDisplay";
import PaymentSection from "@/components/PaymentSection";

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  in_progress: "bg-purple-100 text-purple-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
  no_show: "bg-gray-100 text-gray-800",
};

export default function BookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    api
      .get(`/tourist/bookings/${id}`)
      .then((res) => setBooking(res.data.booking))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  const handleCancel = async () => {
    if (!booking || !confirm("Are you sure you want to cancel this booking?"))
      return;
    setCancelling(true);
    try {
      await api.delete(`/tourist/bookings/${booking.id}`);
      setBooking({ ...booking, status: "cancelled" });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Failed to cancel";
      alert(msg);
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-700" />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <p className="text-gray-500">Booking not found.</p>
      </div>
    );
  }

  const canCancel =
    booking.status === "pending" || booking.status === "confirmed";
  const canPay =
    booking.payment_status === "unpaid" && booking.status !== "cancelled";

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <Link
        href="/bookings"
        className="text-emerald-700 hover:underline text-sm mb-4 inline-block"
      >
        &larr; Back to bookings
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-start justify-between flex-wrap gap-3">
              <div>
                <h1 className="text-2xl font-bold text-gray-800">
                  {booking.tour_package?.title || "Tour Package"}
                </h1>
                <p className="text-gray-500">
                  Ref: {booking.booking_ref}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[booking.status] || "bg-gray-100 text-gray-800"}`}
                >
                  {booking.status.replace("_", " ")}
                </span>
                {canCancel && (
                  <button
                    onClick={handleCancel}
                    disabled={cancelling}
                    className="px-3 py-1 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 disabled:opacity-50 transition cursor-pointer"
                  >
                    {cancelling ? "Cancelling..." : "Cancel"}
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
              <div>
                <p className="text-sm text-gray-500">Tour Date</p>
                <p className="font-medium">
                  {new Date(booking.tour_date).toLocaleDateString("en-PH", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">People</p>
                <p className="font-medium">{booking.number_of_people}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Price</p>
                <p className="font-bold text-emerald-700">
                  &#8369;{parseFloat(booking.total_price).toFixed(2)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Payment</p>
                <p
                  className={`font-medium ${booking.payment_status === "paid" ? "text-green-700" : "text-orange-700"}`}
                >
                  {booking.payment_status}
                </p>
              </div>
            </div>

            {booking.special_requests && (
              <div className="mt-4">
                <p className="text-sm text-gray-500">Special Requests</p>
                <p className="text-gray-700">{booking.special_requests}</p>
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4">
              Participants
            </h2>
            <div className="space-y-3">
              {booking.participants?.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-gray-800">{p.full_name}</p>
                    <p className="text-xs text-gray-500">
                      {p.age && `Age: ${p.age}`}
                      {p.id_type && ` | ${p.id_type}: ${p.id_number}`}
                    </p>
                  </div>
                  {p.qr_ticket && (
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${p.qr_ticket.is_scanned ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"}`}
                    >
                      {p.qr_ticket.is_scanned ? "Scanned" : "Not scanned"}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {booking.tour_package?.spots && booking.tour_package.spots.length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-gray-800 mb-4">
                Tour Itinerary
              </h2>
              <div className="space-y-3">
                {booking.tour_package.spots
                  .sort((a, b) => a.pivot.visit_order - b.pivot.visit_order)
                  .map((spot) => {
                    const progress = booking.tour_progress?.find(
                      (p) => p.spot_id === spot.id
                    );
                    return (
                      <div
                        key={spot.id}
                        className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg"
                      >
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0 ${
                            progress?.status === "visited"
                              ? "bg-green-600"
                              : progress?.status === "in_progress"
                                ? "bg-blue-600"
                                : progress?.status === "skipped"
                                  ? "bg-gray-400"
                                  : "bg-gray-300"
                          }`}
                        >
                          {spot.pivot.visit_order}
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">
                            {spot.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {progress
                              ? `Status: ${progress.status.replace("_", " ")}`
                              : "Not started"}
                          </p>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4">
              QR Tickets
            </h2>
            {booking.participants?.some((p) => p.qr_ticket) ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {booking.participants
                  ?.filter((p) => p.qr_ticket)
                  .map((p) => (
                    <QRDisplay
                      key={p.id}
                      ticket={p.qr_ticket!}
                      participantName={p.full_name}
                      packageName={
                        booking.tour_package?.title || "Tour Package"
                      }
                      tourDate={booking.tour_date}
                      bookingRef={booking.booking_ref}
                    />
                  ))}
              </div>
            ) : (
              <p className="text-gray-500">No QR tickets available.</p>
            )}
          </div>
        </div>

        <div className="lg:col-span-1">
          {canPay && (
            <PaymentSection
              bookingId={booking.id}
              amount={parseFloat(booking.total_price)}
              onPaid={() => {
                setBooking({
                  ...booking,
                  payment_status: "paid",
                  status:
                    booking.status === "pending" ? "confirmed" : booking.status,
                });
                router.refresh();
              }}
            />
          )}

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mt-6">
            <h3 className="font-bold text-gray-800 mb-3">Trip Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Package</span>
                <span className="font-medium">
                  {booking.tour_package?.title}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Duration</span>
                <span className="font-medium">
                  {booking.tour_package?.duration_days} day
                  {booking.tour_package &&
                  booking.tour_package.duration_days > 1
                    ? "s"
                    : ""}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Difficulty</span>
                <span className="font-medium capitalize">
                  {booking.tour_package?.difficulty}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">People</span>
                <span className="font-medium">
                  {booking.number_of_people}
                </span>
              </div>
              <div className="border-t pt-2 mt-2">
                <div className="flex justify-between font-bold">
                  <span>Total</span>
                  <span className="text-emerald-700">
                    &#8369;{parseFloat(booking.total_price).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            {booking.guide_assignment && (
              <div className="mt-4 pt-4 border-t">
                <p className="text-sm text-gray-500">Assigned Guide</p>
                <p className="font-medium text-gray-800">
                  {booking.guide_assignment.guide?.full_name || "N/A"}
                </p>
                <span
                  className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full ${
                    booking.guide_assignment.status === "assigned"
                      ? "bg-yellow-100 text-yellow-800"
                      : booking.guide_assignment.status === "accepted"
                        ? "bg-blue-100 text-blue-800"
                        : booking.guide_assignment.status === "completed"
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                  }`}
                >
                  {booking.guide_assignment.status}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}