"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import type { TouristSpot, TourPackage, PaginatedResponse } from "@/lib/types";

export default function HomePage() {
  const { user } = useAuth();
  const [spots, setSpots] = useState<TouristSpot[]>([]);
  const [packages, setPackages] = useState<TourPackage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([api.get("/tourist/spots"), api.get("/tourist/tour-packages")])
      .then(([spotsRes, pkgsRes]) => {
        const spotsData = spotsRes.data as PaginatedResponse<TouristSpot>;
        const pkgsData = pkgsRes.data as PaginatedResponse<TourPackage>;
        setSpots(spotsData.data.slice(0, 6));
        setPackages(pkgsData.data.slice(0, 3));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center px-4">
        <h1 className="text-4xl font-bold text-emerald-800 mb-4">
          Welcome to MPTMS
        </h1>
        <p className="text-gray-600 mb-8 text-lg text-center max-w-md">
          Discover amazing tourist destinations and book your next adventure.
        </p>
        <Link
          href="/login"
          className="px-8 py-3 bg-emerald-700 text-white rounded-lg font-medium hover:bg-emerald-800 transition"
        >
          Get Started
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-700" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="bg-emerald-800 rounded-2xl p-8 mb-10 text-white">
        <h1 className="text-3xl font-bold mb-2">Hi, {user.full_name}!</h1>
        <p className="text-emerald-200">
          Ready to explore? Browse our spots and packages below.
        </p>
      </div>

      <section className="mb-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-800">
            Popular Tourist Spots
          </h2>
          <Link
            href="/spots"
            className="text-emerald-700 font-medium hover:underline text-sm"
          >
            View All &rarr;
          </Link>
        </div>
        {spots.length === 0 ? (
          <p className="text-gray-500">No spots available yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {spots.map((spot) => (
              <Link
                key={spot.id}
                href={`/spots/${spot.id}`}
                className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition group"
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
                  <h3 className="font-semibold text-gray-800 group-hover:text-emerald-700 transition">
                    {spot.name}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">{spot.location}</p>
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
      </section>

      <section>
        <h2 className="text-2xl font-bold text-gray-800 mb-4">
          Tour Packages
        </h2>
        {packages.length === 0 ? (
          <p className="text-gray-500">No packages available yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {packages.map((pkg) => (
              <Link
                key={pkg.id}
                href={`/packages/${pkg.id}`}
                className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition group"
              >
                <div className="h-40 bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center">
                  {pkg.cover_image ? (
                    <img
                      src={pkg.cover_image}
                      alt={pkg.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-white text-4xl">&#127890;</span>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-gray-800 group-hover:text-emerald-700 transition">
                    {pkg.title}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    {pkg.duration_days} day{pkg.duration_days > 1 ? "s" : ""}{" "}
                    &middot; {pkg.difficulty}
                  </p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-emerald-700 font-bold">
                      &#8369;{parseFloat(pkg.price_per_person).toFixed(2)}
                    </span>
                    <span className="text-xs text-gray-400">per person</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}