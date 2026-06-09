"use client";

import { useEffect, useState } from "react";
import { getUsers, updateUser } from "@/lib/api";
import { User } from "@/lib/types";
import { Mail, Phone, Shield, ToggleLeft, ToggleRight } from "lucide-react";

const ROLE_COLOR: Record<string, string> = {
  admin: "bg-red-100 text-red-700",
  guide: "bg-blue-100 text-blue-700",
  tourist: "bg-gray-100 text-gray-600",
};

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filterRole, setFilterRole] = useState("");

  useEffect(() => {
    setLoading(true);
    getUsers(page, filterRole || undefined)
      .then((res) => { setUsers(res.data); setTotalPages(res.meta.last_page); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [page, filterRole]);

  async function handleToggle(user: User) {
    try {
      await updateUser(user.id, { is_active: !user.is_active });
      setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, is_active: !u.is_active } : u)));
    } catch {
      alert("Failed to update user.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Users</h2>
          <p className="text-sm text-gray-500 mt-1">Manage all platform users</p>
        </div>
        <select value={filterRole} onChange={(e) => { setFilterRole(e.target.value); setPage(1); }} className="text-sm">
          <option value="">All roles</option>
          <option value="admin">Admins</option>
          <option value="guide">Guides</option>
          <option value="tourist">Tourists</option>
        </select>
      </div>

      {loading ? (
        <div className="text-gray-400 animate-pulse">Loading...</div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {users.map((u) => (
              <div key={u.id} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm">
                      {u.full_name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{u.full_name}</p>
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${ROLE_COLOR[u.role] || "bg-gray-100"}`}>
                        {u.role}
                      </span>
                    </div>
                  </div>
                  <button onClick={() => handleToggle(u)} className="text-gray-400 hover:text-blue-600 transition-colors" title={u.is_active ? "Deactivate" : "Activate"}>
                    {u.is_active ? <ToggleRight className="w-6 h-6 text-green-500" /> : <ToggleLeft className="w-6 h-6 text-gray-300" />}
                  </button>
                </div>
                <div className="space-y-1.5 text-sm text-gray-500 border-t border-gray-50 pt-3">
                  <div className="flex items-center gap-2"><Mail className="w-3.5 h-3.5" /> {u.email}</div>
                  <div className="flex items-center gap-2"><Phone className="w-3.5 h-3.5" /> {u.phone || "No phone"}</div>
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${u.is_active ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>
                      {u.is_active ? "Active" : "Inactive"}
                    </span>
                  </div>
                </div>
              </div>
            ))}
            {users.length === 0 && (
              <div className="col-span-full text-center py-12 text-gray-400">No users found.</div>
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