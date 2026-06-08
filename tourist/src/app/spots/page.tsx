"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/lib/api";
import type { TouristSpot, PaginatedResponse } from "@/lib/types";

export default function SpotsPage() {
  const [spots, setSpots] = useState<TouristSpot[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    api
      .get("/tourist/spots")
      .then((res) => {
        const data = res.data as PaginatedResponse<TouristSpot>;
        setSpots(data.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = spots.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      (s.location && s.location.toLowerCase().includes(search.toLowerCase())) ||
      (s.category && s.category.toLowerCase().includes(search.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-700" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">Tourist Spots</h1>
      <p className="text-gray-500 mb-6">
        Discover amazing destinations for your next trip.
      </p>

      <input
        type="text"
        placeholder="Search spots..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full max-w-md mb-8 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
      />

      {filtered.length === 0 ? (
        <p className="text-gray-500">No spots found.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((spot) => (
            <Link
              key={spot.id}
              href={`/spots/${spot.id}`}
              className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition"
            >
              <div className="h-40 bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center">
                {spot.images?.[0] ? (
                  <img
                    src={spot.images[0]}
                    alt={spot.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-white text-4xl">&#127966;</span>
                )}
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-gray-800">{spot.name}</h3>
                <p className="text-sm text-gray-500 mt-1">
                  {spot.location}
                  {spot.category && (
                    <>
                      {" "}
                      &middot;{" "}
                      <span className="text-emerald-600">{spot.category}</span>
                    </>
                  )}
                </p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-sm text-emerald-700 font-medium">
                    &#9733; {parseFloat(spot.rating).toFixed(1)}
                  </span>
                  {parseFloat(spot.entry_fee) > 0 && (
                    <span className="text-sm text-gray-500">
                      &#8369;{parseFloat(spot.entry_fee).toFixed(2)}
                    </span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}