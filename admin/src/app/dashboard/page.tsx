"use client";

import { useEffect, useState } from "react";
import { getAnalytics } from "@/lib/api";
import { Analytics } from "@/lib/types";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend
} from "recharts";
import { CalendarCheck, DollarSign, Users, TrendingUp, AlertTriangle, ClipboardList } from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  pending: "#facc15", confirmed: "#3b82f6", in_progress: "#f97316",
  completed: "#22c55e", cancelled: "#ef4444",
};

export default function DashboardPage() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAnalytics().then(setAnalytics).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-gray-400 animate-pulse">Loading dashboard...</div>;
  if (!analytics) return <div className="text-red-500">Failed to load analytics.</div>;

  const stats = [
    { label: "Total Bookings", value: analytics.overview.total_bookings, icon: CalendarCheck, color: "blue" },
    { label: "Revenue", value: `₱${analytics.overview.total_revenue.toLocaleString()}`, icon: DollarSign, color: "green" },
    { label: "Active Today", value: analytics.overview.active_tours_today, icon: Users, color: "orange" },
    { label: "Total Visitors", value: analytics.overview.total_visitors, icon: TrendingUp, color: "purple" },
    { label: "Completed", value: analytics.overview.completed_tours, icon: ClipboardList, color: "emerald" },
    { label: "Cancel Rate", value: `${analytics.overview.cancellation_rate}%`, icon: AlertTriangle, color: "red" },
  ];

  const colorMap: Record<string, string> = { blue: "bg-blue-50 text-blue-700", green: "bg-green-50 text-green-700", orange: "bg-orange-50 text-orange-700", purple: "bg-purple-50 text-purple-700", emerald: "bg-emerald-50 text-emerald-700", red: "bg-red-50 text-red-700" };
  const iconColor: Record<string, string> = { blue: "text-blue-600", green: "text-green-600", orange: "text-orange-600", purple: "text-purple-600", emerald: "text-emerald-600", red: "text-red-600" };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-sm text-gray-500 mt-1">Overview of your tourism business</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 flex items-center gap-4">
            <div className={`p-3 rounded-lg ${colorMap[s.color]}`}>
              <s.icon className={`w-6 h-6 ${iconColor[s.color]}`} />
            </div>
            <div>
              <p className="text-sm text-gray-500">{s.label}</p>
              <p className="text-2xl font-bold text-gray-900">{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Revenue Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={analytics.revenue_trend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(d: string) => d.slice(5)} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="revenue" stroke="#3b82f6" name="Revenue (₱)" strokeWidth={2} />
              <Line type="monotone" dataKey="bookings" stroke="#22c55e" name="Bookings" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Booking Status Breakdown</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={analytics.booking_status_breakdown} dataKey="count" nameKey="status" cx="50%" cy="50%" outerRadius={100} label={({ status, count }: { status: string; count: number }) => `${status}: ${count}`}>
                {analytics.booking_status_breakdown.map((entry) => (
                  <Cell key={entry.status} fill={STATUS_COLORS[entry.status] || "#9ca3af"} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Top Spots</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analytics.top_spots} layout="vertical" margin={{ left: 80 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={70} />
              <Tooltip />
              <Bar dataKey="booking_count" fill="#6366f1" radius={[0, 4, 4, 0]} name="Bookings" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Guide Performance</h3>
          <div className="max-h-[300px] overflow-y-auto space-y-3">
            {analytics.guide_performance.map((g) => (
              <div key={g.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="font-medium text-sm text-gray-800">{g.full_name}</span>
                <div className="flex gap-4 text-xs">
                  <span className="text-blue-600">{g.total_assignments} assigned</span>
                  <span className="text-green-600">{g.completed_tours} completed</span>
                  <span className="text-red-500">{g.declined_tours} declined</span>
                </div>
              </div>
            ))}
            {analytics.guide_performance.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-8">No guide data yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}