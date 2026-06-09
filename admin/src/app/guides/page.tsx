"use client";

import { useEffect, useState } from "react";
import { getGuides } from "@/lib/api";
import { User } from "@/lib/types";
import { Mail, Phone, Circle } from "lucide-react";

type Guide = User & { active_tours: number };

export default function GuidesPage() {
  const [guides, setGuides] = useState<Guide[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    setLoading(true);
    getGuides(page)
      .then((res) => { setGuides(res.data); setTotalPages(res.meta.last_page); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [page]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Guides</h2>
        <p className="text-sm text-gray-500 mt-1">Guide roster and active tour count</p>
      </div>

      {loading ? (
        <div className="text-gray-400 animate-pulse">Loading...</div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {guides.map((g) => (
              <div key={g.id} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm">
                      {g.full_name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{g.full_name}</p>
                      <p className="text-xs text-gray-500">{g.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full text-xs font-medium">
                    <Circle className="w-2 h-2 fill-current" />
                    {g.active_tours} active
                  </div>
                </div>
                <div className="space-y-1.5 text-sm text-gray-500 border-t border-gray-50 pt-3">
                  <div className="flex items-center gap-2"><Phone className="w-3.5 h-3.5" /> {g.phone || "No phone"}</div>
                  <div className="flex items-center gap-2"><span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${g.is_active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>{g.is_active ? "Active" : "Inactive"}</span></div>
                </div>
              </div>
            ))}
            {guides.length === 0 && (
              <div className="col-span-full text-center py-12 text-gray-400">No guides registered.</div>
            )}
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