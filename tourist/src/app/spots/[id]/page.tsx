"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import type { TouristSpot, TourPackage, PaginatedResponse } from "@/lib/types";

export default function SpotDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { user } = useAuth();
  const { id } = use(params);
  const [spot, setSpot] = useState<TouristSpot | null>(null);
  const [packages, setPackages] = useState<TourPackage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      api.get("/tourist/spots"),
      api.get("/tourist/tour-packages"),
    ])
      .then(([spotsRes, pkgsRes]) => {
        const spotsData = spotsRes.data as PaginatedResponse<TouristSpot>;
        const found = spotsData.data.find((s) => s.id === parseInt(id));
        setSpot(found || null);

        const pkgsData = pkgsRes.data as PaginatedResponse<TourPackage>;
        setPackages(
          pkgsData.data.filter((pkg) =>
            pkg.spots?.some((s) => s.id === parseInt(id))
          )
        );
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id, user]);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-700" />
      </div>
    );
  }

  if (!spot) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <p className="text-gray-500">Spot not found.</p>
        <Link href="/spots" className="text-emerald-700 hover:underline">
          &larr; Back to spots
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <Link
        href="/spots"
        className="text-emerald-700 hover:underline text-sm mb-4 inline-block"
      >
        &larr; Back to spots
      </Link>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="h-64 bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center">
          {spot.images?.[0] ? (
            <img
              src={spot.images[0]}
              alt={spot.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-white text-6xl">&#127966;</span>
          )}
        </div>
        <div className="p-6">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">
                {spot.name}
              </h1>
              <p className="text-gray-500 mt-1">{spot.location}</p>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-emerald-700 font-medium">
                &#9733; {parseFloat(spot.rating).toFixed(1)}
              </span>
              {parseFloat(spot.entry_fee) > 0 && (
                <span className="text-gray-700 font-medium">
                  &#8369;{parseFloat(spot.entry_fee).toFixed(2)}
                </span>
              )}
            </div>
          </div>

          {spot.category && (
            <span className="inline-block mt-3 px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-sm font-medium">
              {spot.category}
            </span>
          )}

          {spot.description && (
            <p className="mt-4 text-gray-700 leading-relaxed">
              {spot.description}
            </p>
          )}

          {spot.opening_hours && (
            <div className="mt-4">
              <h3 className="font-medium text-gray-800">Opening Hours</h3>
              <p className="text-gray-600 text-sm">{spot.opening_hours}</p>
            </div>
          )}

          {spot.images && spot.images.length > 1 && (
            <div className="mt-6">
              <h3 className="font-medium text-gray-800 mb-2">Gallery</h3>
              <div className="flex gap-3 overflow-x-auto pb-2">
                {spot.images.slice(1).map((img, i) => (
                  <img
                    key={i}
                    src={img}
                    alt={`${spot.name} ${i + 2}`}
                    className="w-40 h-28 object-cover rounded-lg flex-shrink-0"
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {packages.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            Available Packages Including This Spot
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {packages.map((pkg) => (
              <Link
                key={pkg.id}
                href={`/packages/${pkg.id}`}
                className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 hover:shadow-md transition"
              >
                <h3 className="font-semibold text-gray-800">{pkg.title}</h3>
                <p className="text-sm text-gray-500 mt-1">
                  {pkg.duration_days} day{pkg.duration_days > 1 ? "s" : ""}{" "}
                  &middot; {pkg.difficulty}
                </p>
                <p className="text-emerald-700 font-bold mt-2">
                  &#8369;{parseFloat(pkg.price_per_person).toFixed(2)}{" "}
                  <span className="text-xs text-gray-400 font-normal">
                    / person
                  </span>
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {packages.length === 0 && (
        <section className="mt-10">
          <p className="text-gray-500">
            No tour packages currently include this spot.
          </p>
          <Link
            href="/spots"
            className="text-emerald-700 hover:underline mt-2 inline-block"
          >
            Browse all packages &rarr;
          </Link>
        </section>
      )}
    </div>
  );
}