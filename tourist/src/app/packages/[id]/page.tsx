"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import api from "@/lib/api";
import type { TourPackage, CreateParticipantInput } from "@/lib/types";

export default function PackageDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [pkg, setPkg] = useState<TourPackage | null>(null);
  const [loading, setLoading] = useState(true);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [tourDate, setTourDate] = useState("");
  const [participants, setParticipants] = useState<CreateParticipantInput[]>([
    { full_name: "" },
  ]);
  const [specialRequests, setSpecialRequests] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/tourist/tour-packages/${id}`)
      .then((res) => setPkg(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  const addParticipant = () => {
    setParticipants([...participants, { full_name: "" }]);
  };

  const removeParticipant = (idx: number) => {
    if (participants.length <= 1) return;
    setParticipants(participants.filter((_, i) => i !== idx));
  };

  const updateParticipant = (
    idx: number,
    field: keyof CreateParticipantInput,
    value: string
  ) => {
    const updated = [...participants];
    updated[idx] = { ...updated[idx], [field]: value };
    setParticipants(updated);
  };

  const handleBooking = async () => {
    setError("");
    if (!tourDate) {
      setError("Please select a tour date.");
      return;
    }
    const emptyName = participants.find((p) => !p.full_name.trim());
    if (emptyName) {
      setError("All participants must have a name.");
      return;
    }
    setBookingLoading(true);
    try {
      const payload = {
        tour_package_id: parseInt(id),
        tour_date: tourDate,
        participants: participants.map((p) => ({
          full_name: p.full_name,
          age: p.age ? parseInt(p.age as unknown as string) : null,
          id_type: p.id_type || null,
          id_number: p.id_number || null,
        })),
        special_requests: specialRequests || null,
      };
      const res = await api.post("/tourist/bookings", payload);
      router.push(`/bookings/${res.data.booking.id}`);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Booking failed";
      setError(msg);
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-700" />
      </div>
    );
  }

  if (!pkg) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <p className="text-gray-500">Package not found.</p>
      </div>
    );
  }

  const totalPrice =
    parseFloat(pkg.price_per_person) * participants.length;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <Link
        href="/"
        className="text-emerald-700 hover:underline text-sm mb-4 inline-block"
      >
        &larr; Back to Home
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="h-56 bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center">
              {pkg.cover_image ? (
                <img
                  src={pkg.cover_image}
                  alt={pkg.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-white text-6xl">&#127890;</span>
              )}
            </div>
            <div className="p-6">
              <h1 className="text-2xl font-bold text-gray-800">
                {pkg.title}
              </h1>
              <div className="flex flex-wrap gap-2 mt-2">
                <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                  {pkg.duration_days} day{pkg.duration_days > 1 ? "s" : ""}
                </span>
                <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium">
                  {pkg.difficulty}
                </span>
                <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">
                  Max {pkg.max_capacity} people
                </span>
              </div>
              {pkg.description && (
                <p className="mt-4 text-gray-700 leading-relaxed">
                  {pkg.description}
                </p>
              )}

              {pkg.spots && pkg.spots.length > 0 && (
                <div className="mt-6">
                  <h3 className="font-semibold text-gray-800 mb-3">
                    Included Spots
                  </h3>
                  <div className="space-y-3">
                    {pkg.spots
                      .sort(
                        (a, b) => a.pivot.visit_order - b.pivot.visit_order
                      )
                      .map((spot) => (
                        <Link
                          key={spot.id}
                          href={`/spots/${spot.id}`}
                          className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
                        >
                          <div className="w-8 h-8 bg-emerald-600 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                            {spot.pivot.visit_order}
                          </div>
                          <div>
                            <p className="font-medium text-gray-800">
                              {spot.name}
                            </p>
                            <p className="text-xs text-gray-500">
                              {spot.pivot.estimated_minutes} min
                              {spot.location ? ` &middot; ${spot.location}` : ""}
                            </p>
                          </div>
                        </Link>
                      ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sticky top-20">
            <p className="text-3xl font-bold text-emerald-700">
              &#8369;{parseFloat(pkg.price_per_person).toFixed(2)}
            </p>
            <p className="text-gray-500 text-sm">per person</p>

            {!bookingOpen ? (
              <button
                onClick={() => setBookingOpen(true)}
                className="mt-4 w-full py-3 bg-emerald-700 text-white rounded-lg font-medium hover:bg-emerald-800 transition cursor-pointer"
              >
                Book Now
              </button>
            ) : (
              <div className="mt-4 space-y-4">
                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
                    {error}
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tour Date
                  </label>
                  <input
                    type="date"
                    value={tourDate}
                    onChange={(e) => setTourDate(e.target.value)}
                    min={new Date().toISOString().split("T")[0]}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Participants ({participants.length})
                  </label>
                  <div className="space-y-3 max-h-64 overflow-y-auto">
                    {participants.map((p, i) => (
                      <div
                        key={i}
                        className="p-3 bg-gray-50 rounded-lg space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-gray-500">
                            Participant {i + 1}
                          </span>
                          {participants.length > 1 && (
                            <button
                              onClick={() => removeParticipant(i)}
                              className="text-red-500 text-xs hover:underline cursor-pointer"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                        <input
                          placeholder="Full name *"
                          value={p.full_name}
                          onChange={(e) =>
                            updateParticipant(i, "full_name", e.target.value)
                          }
                          className="w-full px-2 py-1.5 border border-gray-200 rounded text-sm focus:ring-1 focus:ring-emerald-500 outline-none"
                        />
                        <div className="grid grid-cols-3 gap-2">
                          <input
                            placeholder="Age"
                            type="number"
                            min={1}
                            max={120}
                            value={p.age || ""}
                            onChange={(e) =>
                              updateParticipant(i, "age", e.target.value)
                            }
                            className="px-2 py-1.5 border border-gray-200 rounded text-sm focus:ring-1 focus:ring-emerald-500 outline-none"
                          />
                          <input
                            placeholder="ID Type"
                            value={p.id_type || ""}
                            onChange={(e) =>
                              updateParticipant(i, "id_type", e.target.value)
                            }
                            className="px-2 py-1.5 border border-gray-200 rounded text-sm focus:ring-1 focus:ring-emerald-500 outline-none"
                          />
                          <input
                            placeholder="ID Number"
                            value={p.id_number || ""}
                            onChange={(e) =>
                              updateParticipant(i, "id_number", e.target.value)
                            }
                            className="px-2 py-1.5 border border-gray-200 rounded text-sm focus:ring-1 focus:ring-emerald-500 outline-none"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={addParticipant}
                    className="mt-2 text-emerald-700 text-sm font-medium hover:underline cursor-pointer"
                  >
                    + Add participant
                  </button>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Special Requests
                  </label>
                  <textarea
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-sm"
                  />
                </div>

                <div className="border-t pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">
                      {participants.length} &times; &#8369;
                      {parseFloat(pkg.price_per_person).toFixed(2)}
                    </span>
                    <span className="font-bold text-lg">
                      &#8369;{totalPrice.toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => setBookingOpen(false)}
                    className="flex-1 py-2.5 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleBooking}
                    disabled={bookingLoading}
                    className="flex-1 py-2.5 bg-emerald-700 text-white rounded-lg font-medium hover:bg-emerald-800 disabled:opacity-50 transition cursor-pointer"
                  >
                    {bookingLoading
                      ? "Booking..."
                      : `Book (${participants.length})`}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}