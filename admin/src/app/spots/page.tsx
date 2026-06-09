"use client";

import { useEffect, useState } from "react";
import { getSpots, createSpot, updateSpot, deleteSpot } from "@/lib/api";
import { TouristSpot, SpotFormData } from "@/lib/types";
import { Plus, Pencil, Trash2, MapPin } from "lucide-react";

const emptyForm: SpotFormData = { name: "", description: "", location: "", category: "", is_active: true };

export default function SpotsPage() {
  const [spots, setSpots] = useState<TouristSpot[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<TouristSpot | null>(null);
  const [form, setForm] = useState<SpotFormData>(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => { loadSpots(); }, [page]);

  async function loadSpots() {
    setLoading(true);
    try {
      const res = await getSpots(page);
      setSpots(res.data);
      setTotalPages(res.meta.last_page);
    } catch {
      setError("Failed to load spots.");
    } finally {
      setLoading(false);
    }
  }

  function openCreate() { setEditing(null); setForm(emptyForm); setError(""); setShowModal(true); }
  function openEdit(spot: TouristSpot) {
    setEditing(spot);
    setForm({ name: spot.name, description: spot.description ?? "", location: spot.location ?? "", latitude: spot.latitude ?? undefined, longitude: spot.longitude ?? undefined, category: spot.category ?? "", images: spot.images ?? undefined, opening_hours: spot.opening_hours ?? "", entry_fee: spot.entry_fee ?? undefined, is_active: spot.is_active });
    setError("");
    setShowModal(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      if (editing) {
        await updateSpot(editing.id, form);
      } else {
        await createSpot(form);
      }
      setShowModal(false);
      loadSpots();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Operation failed.";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this spot?")) return;
    try {
      await deleteSpot(id);
      loadSpots();
    } catch {
      alert("Failed to delete.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Tourist Spots</h2>
          <p className="text-sm text-gray-500 mt-1">Manage tourist destinations</p>
        </div>
        <button onClick={openCreate} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
          <Plus className="w-4 h-4" /> Add Spot
        </button>
      </div>

      {loading ? (
        <div className="text-gray-400 animate-pulse">Loading...</div>
      ) : (
        <>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="text-left px-6 py-3 font-medium">Name</th>
                  <th className="text-left px-6 py-3 font-medium hidden md:table-cell">Category</th>
                  <th className="text-left px-6 py-3 font-medium hidden lg:table-cell">Location</th>
                  <th className="text-left px-6 py-3 font-medium">Status</th>
                  <th className="text-right px-6 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {spots.map((spot) => (
                  <tr key={spot.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900">{spot.name}</td>
                    <td className="px-6 py-4 text-gray-500 hidden md:table-cell">{spot.category || "—"}</td>
                    <td className="px-6 py-4 text-gray-500 hidden lg:table-cell">{spot.location || "—"}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${spot.is_active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                        {spot.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => openEdit(spot)} className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Edit">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(spot.id)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {spots.length === 0 && (
                  <tr><td colSpan={5} className="px-6 py-12 text-center text-gray-400">No tourist spots yet.</td></tr>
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

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100">
              <h3 className="text-lg font-semibold">{editing ? "Edit Spot" : "Add Spot"}</h3>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && <div className="bg-red-50 text-red-600 text-sm px-4 py-2.5 rounded-lg">{error}</div>}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <input value={form.category || ""} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea rows={3} value={form.description || ""} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                <input value={form.location || ""} onChange={(e) => setForm({ ...form, location: e.target.value })} className="w-full" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Entry Fee</label>
                  <input type="number" step="0.01" value={form.entry_fee ?? ""} onChange={(e) => setForm({ ...form, entry_fee: e.target.value ? Number(e.target.value) : undefined })} className="w-full" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Opening Hours</label>
                  <input value={form.opening_hours || ""} onChange={(e) => setForm({ ...form, opening_hours: e.target.value })} className="w-full" placeholder="9:00 AM - 5:00 PM" />
                </div>
              </div>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={form.is_active ?? true} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} className="w-4 h-4" />
                <span className="text-sm text-gray-700">Active</span>
              </label>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={submitting} className="flex-1 bg-blue-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50">
                  {submitting ? "Saving..." : editing ? "Update" : "Create"}
                </button>
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-gray-100 text-gray-700 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-200">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}