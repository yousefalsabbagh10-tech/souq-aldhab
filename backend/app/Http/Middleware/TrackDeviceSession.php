<?php

namespace App\Http\Middleware;

use Closure;
use App\Models\DeviceSession;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class TrackDeviceSession
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        if (Auth::check()) {
            $user = Auth::user();
            
            DeviceSession::updateOrCreate(
                [
                    'user_id' => $user->id,
                    'device_fingerprint' => md5($request->userAgent() . $request->ip()),
                ],
                [
                    'ip_address' => $request->ip(),
                    'user_agent' => $request->userAgent(),
                    'last_active_at' => now(),
                    'is_active' => true,
                ]
            );
        }

        return $response;
    }
}
