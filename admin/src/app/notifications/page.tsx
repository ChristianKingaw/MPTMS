"use client";

import { useEffect, useState } from "react";
import { sendNotification, getNotifications } from "@/lib/api";
import { UserNotification, NotificationFormData } from "@/lib/types";
import { Send, Mail } from "lucide-react";

const NOTIFICATION_TYPES = [
  "booking_confirmed", "guide_assigned", "tour_reminder",
  "tour_started", "tour_completed", "promo", "system",
];

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<UserNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [sending, setSending] = useState(false);
  const [msg, setMsg] = useState("");

  const [form, setForm] = useState<NotificationFormData>({
    type: "system", title: "", body: "", role: "", send_push: false, send_sms: false,
  });

  useEffect(() => {
    setLoading(true);
    getNotifications(page)
      .then((res) => { setNotifications(res.data); setTotalPages(res.meta.last_page); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [page]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    setMsg("");
    try {
      const payload = { ...form };
      if (!payload.role) delete payload.role;
      const res = await sendNotification(payload);
      setMsg(res.message);
      setForm({ type: "system", title: "", body: "", role: "", send_push: false, send_sms: false });
    } catch {
      setMsg("Failed to send notification.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Notifications</h2>
        <p className="text-sm text-gray-500 mt-1">Send and view system notifications</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 sticky top-[80px]">
            <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
              <Send className="w-4 h-4" /> Send Notification
            </h3>
            <form onSubmit={handleSend} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Title *</label>
                <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full text-sm" placeholder="Notification title" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Body</label>
                <textarea rows={3} value={form.body || ""} onChange={(e) => setForm({ ...form, body: e.target.value })} className="w-full text-sm" placeholder="Optional body text" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Type</label>
                  <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full text-sm">
                    {NOTIFICATION_TYPES.map((t) => (
                      <option key={t} value={t}>{t.replace(/_/g, " ")}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Target Role</label>
                  <select value={form.role || ""} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full text-sm">
                    <option value="">All users</option>
                    <option value="tourist">Tourists</option>
                    <option value="guide">Guides</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 text-sm text-gray-700">
                  <input type="checkbox" checked={form.send_push ?? false} onChange={(e) => setForm({ ...form, send_push: e.target.checked })} className="w-4 h-4" />
                  Push
                </label>
                <label className="flex items-center gap-2 text-sm text-gray-700">
                  <input type="checkbox" checked={form.send_sms ?? false} onChange={(e) => setForm({ ...form, send_sms: e.target.checked })} className="w-4 h-4" />
                  SMS
                </label>
              </div>
              <button type="submit" disabled={sending} className="w-full bg-blue-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2">
                <Send className="w-4 h-4" /> {sending ? "Sending..." : "Send"}
              </button>
              {msg && <p className={`text-xs ${msg.includes("Failed") ? "text-red-500" : "text-green-600"}`}>{msg}</p>}
            </form>
          </div>
        </div>

        <div className="lg:col-span-2">
          {loading ? (
            <div className="text-gray-400 animate-pulse">Loading...</div>
          ) : (
            <>
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-gray-600">
                    <tr>
                      <th className="text-left px-6 py-3 font-medium">Type</th>
                      <th className="text-left px-6 py-3 font-medium">Title</th>
                      <th className="text-left px-6 py-3 font-medium hidden md:table-cell">Body</th>
                      <th className="text-left px-6 py-3 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {notifications.map((n) => (
                      <tr key={n.id} className="hover:bg-gray-50">
                        <td className="px-6 py-3">
                          <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                            {n.type.replace(/_/g, " ")}
                          </span>
                        </td>
                        <td className="px-6 py-3 font-medium text-gray-900">{n.title}</td>
                        <td className="px-6 py-3 text-gray-500 max-w-[200px] truncate hidden md:table-cell">{n.body || "—"}</td>
                        <td className="px-6 py-3">
                          <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${n.is_read ? "bg-gray-100 text-gray-500" : "bg-blue-100 text-blue-700"}`}>
                            {n.is_read ? "Read" : "Unread"}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {notifications.length === 0 && (
                      <tr><td colSpan={4} className="px-6 py-12 text-center text-gray-400">No notifications yet.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-4">
                  <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="px-3 py-1.5 text-sm rounded-lg border disabled:opacity-30">Prev</button>
                  <span className="text-sm text-gray-500">Page {page} of {totalPages}</span>
                  <button disabled={page >= totalPages} onClick={() => setPage(page + 1)} className="px-3 py-1.5 text-sm rounded-lg border disabled:opacity-30">Next</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}