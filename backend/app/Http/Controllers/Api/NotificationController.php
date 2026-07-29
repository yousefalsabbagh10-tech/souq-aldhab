<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $notifications = Notification::with('creator')
            ->where('user_id', $request->user()->id)
            ->when($request->is_read !== null, fn($query) => $query->where('is_read', filter_var($request->is_read, FILTER_VALIDATE_BOOLEAN)))
            ->orderBy('created_at', 'desc')
            ->paginate($request->per_page ?? 20);

        return response()->json($notifications);
    }

    public function show(Request $request, Notification $notification): JsonResponse
    {
        if ($notification->user_id !== $request->user()->id) {
            return response()->json(['message' => 'غير مصرح بالوصول إلى هذا الإشعار.'], 403);
        }

        return response()->json($notification->load('creator'));
    }

    public function markRead(Request $request, Notification $notification): JsonResponse
    {
        if ($notification->user_id !== $request->user()->id) {
            return response()->json(['message' => 'غير مصرح بالوصول إلى هذا الإشعار.'], 403);
        }

        $notification->update(['is_read' => true, 'read_at' => now()]);

        return response()->json($notification);
    }
}
