"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getBooking, getGuides, assignGuide } from "@/lib/api";
import { Booking, User } from "@/lib/types";
import Link from "next/link";
import { ArrowLeft, UserCheck } from "lucide-react";

const STATUS_CLASS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  confirmed: "bg-blue-100 text-blue-700",
  in_progress: "bg-orange-100 text-orange-700",
  completed: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
  paid: "bg-green-100 text-green-700",
};

export default function BookingDetailPage() {
  const { id } = useParams();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [guides, setGuides] = useState<(User & { active_tours: number })[]>([]);
  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState(false);
  const [selectedGuide, setSelectedGuide] = useState("");
  const [assignMsg, setAssignMsg] = useState("");

  useEffect(() => {
    Promise.all([getBooking(Number(id)), getGuides()])
      .then(([bRes, gRes]) => {
        setBooking(bRes.booking);
        setGuides(gRes.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  async function handleAssign() {
    if (!selectedGuide || !booking) return;
    setAssigning(true);
    setAssignMsg("");
    try {
      await assignGuide(booking.id, Number(selectedGuide));
      setAssignMsg("Guide assigned!");
      const res = await getBooking(booking.id);
      setBooking(res.booking);
    } catch {
      setAssignMsg("Failed to assign guide.");
    } finally {
      setAssigning(false);
    }
  }

  const formatDate = (d: string) => new Date(d).toLocaleDateString("en-PH", { year: "numeric", month: "long", day: "numeric" });

  if (loading) return <div className="text-gray-400 animate-pulse">Loading...</div>;
  if (!booking) return <div className="text-red-500">Booking not found.</div>;

  return (
    <div className="space-y-6">
      <Link href="/bookings/" className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800">
        <ArrowLeft className="w-4 h-4" /> Back to Bookings
      </Link>

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Booking {booking.booking_ref}</h2>
          <p className="text-sm text-gray-500 mt-1">{formatDate(booking.created_at)}</p>
        </div>
        <span className={`inline-flex px-3 py-1 rounded-full text-sm font-semibold ${STATUS_CLASS[booking.status] || "bg-gray-100 text-gray-500"}`}>
          {booking.status.replace("_", " ")}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-sm font-semibold text-gray-700 mb-4">Details</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-gray-500">Customer</span><p className="font-medium">{booking.user?.full_name ?? "—"}</p></div>
              <div><span className="text-gray-500">Email</span><p className="font-medium">{booking.user?.email ?? "—"}</p></div>
              <div><span className="text-gray-500">Tour Package</span><p className="font-medium">{booking.tour_package?.title ?? "—"}</p></div>
              <div><span className="text-gray-500">Tour Date</span><p className="font-medium">{formatDate(booking.tour_date)}</p></div>
              <div><span className="text-gray-500">People</span><p className="font-medium">{booking.number_of_people}</p></div>
              <div><span className="text-gray-500">Total Price</span><p className="font-medium">₱{booking.total_price.toLocaleString()}</p></div>
              <div><span className="text-gray-500">Payment</span><p><span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_CLASS[booking.payment_status] || "bg-gray-100"}`}>{booking.payment_status}</span></p></div>
              <div><span className="text-gray-500">Special Requests</span><p className="font-medium">{booking.special_requests || "None"}</p></div>
            </div>
          </div>

          {booking.participants && booking.participants.length > 0 && (
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <h3 className="text-sm font-semibold text-gray-700 mb-4">Participants ({booking.participants.length})</h3>
              <div className="divide-y divide-gray-100">
                {booking.participants.map((p) => (
                  <div key={p.id} className="flex items-center justify-between py-3 text-sm">
                    <div>
                      <p className="font-medium">{p.full_name}</p>
                      <p className="text-gray-500">Age: {p.age ?? "—"} &middot; ID: {p.id_type ? `${p.id_type} ${p.id_number}` : "—"}</p>
                    </div>
                    {p.qr_ticket && (
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${p.qr_ticket.is_scanned ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                        {p.qr_ticket.is_scanned ? "Checked in" : "Not checked in"}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-sm font-semibold text-gray-700 mb-4">Guide Assignment</h3>
            {booking.guide_assignment ? (
              <div className="text-sm space-y-2">
                <p className="font-medium text-gray-900">{booking.guide_assignment.guide?.full_name ?? "Unknown"}</p>
                <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${booking.guide_assignment.status === "completed" ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"}`}>
                  {booking.guide_assignment.status}
                </span>
                {booking.guide_assignment.notes && <p className="text-gray-500 text-xs mt-1">{booking.guide_assignment.notes}</p>}
              </div>
            ) : (
              <div>
                <p className="text-sm text-gray-400 mb-3">No guide assigned yet.</p>
                <select value={selectedGuide} onChange={(e) => setSelectedGuide(e.target.value)} className="w-full text-sm mb-2">
                  <option value="">Select a guide...</option>
                  {guides.map((g) => (
                    <option key={g.id} value={g.id}>{g.full_name} ({g.active_tours} active)</option>
                  ))}
                </select>
                <button onClick={handleAssign} disabled={!selectedGuide || assigning} className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50">
                  <UserCheck className="w-4 h-4" /> {assigning ? "Assigning..." : "Assign Guide"}
                </button>
                {assignMsg && <p className={`text-xs mt-2 ${assignMsg.includes("Failed") ? "text-red-500" : "text-green-600"}`}>{assignMsg}</p>}
              </div>
            )}
          </div>

          {booking.tour_progress && booking.tour_progress.length > 0 && (
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <h3 className="text-sm font-semibold text-gray-700 mb-4">Tour Progress</h3>
              <div className="space-y-2">
                {booking.tour_progress.map((tp) => (
                  <div key={tp.id} className="flex items-center justify-between text-sm py-2 border-b border-gray-50 last:border-0">
                    <span className="font-medium">{tp.spot?.name ?? `Spot #${tp.spot_id}`}</span>
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${tp.status === "visited" ? "bg-green-100 text-green-700" : tp.status === "in_progress" ? "bg-orange-100 text-orange-700" : "bg-gray-100 text-gray-500"}`}>
                      {tp.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}