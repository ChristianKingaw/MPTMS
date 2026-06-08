<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\GuideAssignment;
use App\Models\TouristSpot;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AnalyticsController extends Controller
{
    public function dashboard(Request $request): JsonResponse
    {
        $from = $request->input('from', now()->subDays(30)->toDateString());
        $to = $request->input('to', now()->toDateString());

        return response()->json([
            'overview' => $this->overview($from, $to),
            'revenue_trend' => $this->revenueTrend($from, $to),
            'top_spots' => $this->topSpots($from, $to),
            'guide_performance' => $this->guidePerformance($from, $to),
            'booking_status_breakdown' => $this->bookingStatusBreakdown($from, $to),
        ]);
    }

    private function overview(string $from, string $to): array
    {
        $totalBookings = Booking::whereBetween('created_at', [$from, $to])->count();
        $totalRevenue = Booking::whereBetween('created_at', [$from, $to])
            ->where('payment_status', 'paid')
            ->sum('total_price');
        $activeTours = Booking::where('tour_date', now()->toDateString())
            ->whereIn('status', ['confirmed', 'in_progress'])
            ->count();
        $completedTours = Booking::whereBetween('tour_date', [$from, $to])
            ->where('status', 'completed')
            ->count();
        $cancelledTours = Booking::whereBetween('created_at', [$from, $to])
            ->where('status', 'cancelled')
            ->count();
        $totalVisitors = Booking::whereBetween('tour_date', [$from, $to])
            ->whereIn('status', ['completed', 'in_progress', 'confirmed'])
            ->sum('number_of_people');

        return [
            'total_bookings' => $totalBookings,
            'total_revenue' => (float) $totalRevenue,
            'active_tours_today' => $activeTours,
            'completed_tours' => $completedTours,
            'cancelled_tours' => $cancelledTours,
            'total_visitors' => $totalVisitors,
            'cancellation_rate' => $totalBookings > 0
                ? round(($cancelledTours / $totalBookings) * 100, 2)
                : 0,
        ];
    }

    private function revenueTrend(string $from, string $to): array
    {
        return Booking::select(
                DB::raw("DATE_FORMAT(created_at, '%Y-%m-%d') as date"),
                DB::raw('COUNT(*) as bookings'),
                DB::raw('SUM(CASE WHEN payment_status = "paid" THEN total_price ELSE 0 END) as revenue')
            )
            ->whereBetween('created_at', [$from, $to])
            ->groupBy('date')
            ->orderBy('date')
            ->get()
            ->toArray();
    }

    private function topSpots(string $from, string $to): array
    {
        return DB::table('tour_package_spots')
            ->join('tourist_spots', 'tourist_spots.id', '=', 'tour_package_spots.spot_id')
            ->join('bookings', 'bookings.tour_package_id', '=', 'tour_package_spots.tour_package_id')
            ->whereBetween('bookings.tour_date', [$from, $to])
            ->where('bookings.status', '!=', 'cancelled')
            ->select(
                'tourist_spots.id',
                'tourist_spots.name',
                DB::raw('COUNT(DISTINCT bookings.id) as booking_count')
            )
            ->groupBy('tourist_spots.id', 'tourist_spots.name')
            ->orderByDesc('booking_count')
            ->limit(10)
            ->get()
            ->toArray();
    }

    private function guidePerformance(string $from, string $to): array
    {
        return DB::table('guide_assignments')
            ->join('users', 'users.id', '=', 'guide_assignments.guide_id')
            ->join('bookings', 'bookings.id', '=', 'guide_assignments.booking_id')
            ->whereBetween('bookings.tour_date', [$from, $to])
            ->select(
                'users.id',
                'users.full_name',
                DB::raw('COUNT(*) as total_assignments'),
                DB::raw("SUM(CASE WHEN guide_assignments.status = 'completed' THEN 1 ELSE 0 END) as completed_tours"),
                DB::raw("SUM(CASE WHEN guide_assignments.status = 'declined' THEN 1 ELSE 0 END) as declined_tours")
            )
            ->groupBy('users.id', 'users.full_name')
            ->orderByDesc('completed_tours')
            ->get()
            ->toArray();
    }

    private function bookingStatusBreakdown(string $from, string $to): array
    {
        return Booking::select(
                'status',
                DB::raw('COUNT(*) as count')
            )
            ->whereBetween('created_at', [$from, $to])
            ->groupBy('status')
            ->get()
            ->toArray();
    }
}