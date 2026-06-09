"use client";

import { useEffect, useState } from "react";
import { getAnalytics } from "@/lib/api";
import { Analytics } from "@/lib/types";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend, Area, AreaChart
} from "recharts";
import { CalendarCheck, DollarSign, Users, TrendingUp } from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  pending: "#facc15", confirmed: "#3b82f6", in_progress: "#f97316",
  completed: "#22c55e", cancelled: "#ef4444",
};

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  function load(fromDate?: string, toDate?: string) {
    setLoading(true);
    getAnalytics(fromDate, toDate)
      .then(setAnalytics)
      .catch(console.error)
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  function handleFilter(e: React.FormEvent) {
    e.preventDefault();
    load(from || undefined, to || undefined);
  }

  if (loading) return <div className="text-gray-400 animate-pulse">Loading analytics...</div>;
  if (!analytics) return <div className="text-red-500">Failed to load.</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Analytics</h2>
          <p className="text-sm text-gray-500 mt-1">Detailed business insights</p>
        </div>
        <form onSubmit={handleFilter} className="flex items-center gap-2">
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="text-sm" />
          <span className="text-gray-400 text-sm">to</span>
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="text-sm" />
          <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700">Filter</button>
        </form>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Revenue", value: `₱${analytics.overview.total_revenue.toLocaleString()}`, icon: DollarSign, color: "bg-green-50 text-green-700" },
          { label: "Total Bookings", value: analytics.overview.total_bookings, icon: CalendarCheck, color: "bg-blue-50 text-blue-700" },
          { label: "Active Today", value: analytics.overview.active_tours_today, icon: Users, color: "bg-orange-50 text-orange-700" },
          { label: "Total Visitors", value: analytics.overview.total_visitors, icon: TrendingUp, color: "bg-purple-50 text-purple-700" },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 flex items-center gap-4">
            <div className={`p-3 rounded-lg ${s.color}`}>
              <s.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-gray-500">{s.label}</p>
              <p className="text-xl font-bold text-gray-900">{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Revenue & Bookings Trend</h3>
          <ResponsiveContainer width="100%" height={320}>
            <AreaChart data={analytics.revenue_trend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(d: string) => d.slice(5)} />
              <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Area yAxisId="left" type="monotone" dataKey="revenue" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.1} name="Revenue (₱)" />
              <Area yAxisId="right" type="monotone" dataKey="bookings" stroke="#22c55e" fill="#22c55e" fillOpacity={0.1} name="Bookings" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Status Breakdown</h3>
          <ResponsiveContainer width="100%" height={320}>
            <PieChart>
              <Pie data={analytics.booking_status_breakdown} dataKey="count" nameKey="status" cx="50%" cy="50%" innerRadius={60} outerRadius={110} label={({ status, count }: { status: string; count: number }) => `${status}: ${count}`}>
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
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Top Tourist Spots</h3>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={analytics.top_spots} layout="vertical" margin={{ left: 100 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={90} />
              <Tooltip />
              <Bar dataKey="booking_count" fill="#6366f1" radius={[0, 4, 4, 0]} name="Bookings" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Guide Performance</h3>
          <div className="max-h-[350px] overflow-y-auto space-y-3">
            {analytics.guide_performance.map((g) => (
              <div key={g.id} className="p-3 bg-gray-50 rounded-lg">
                <p className="font-medium text-sm text-gray-900">{g.full_name}</p>
                <div className="flex gap-4 mt-1.5 text-xs">
                  <span className="text-blue-600 font-medium">{g.total_assignments} assigned</span>
                  <span className="text-green-600 font-medium">{g.completed_tours} completed</span>
                  <span className="text-red-500 font-medium">{g.declined_tours} declined</span>
                </div>
              </div>
            ))}
            {analytics.guide_performance.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-12">No guide data yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}