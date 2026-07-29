<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\DeviceSession;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function login(Request $request): JsonResponse
    {
        $request->validate([
            'email'             => 'required|email',
            'password'          => 'required|string',
            'device_name'       => 'nullable|string|max:255',
            'device_fingerprint'=> 'nullable|string',
        ]);

        $user = User::where('email', $request->email)->first();

        if (! $user || ! Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['بيانات الدخول غير صحيحة.'],
            ]);
        }

        if (! ($user->is_active ?? true)) {
            return response()->json(['message' => 'الحساب معطّل. تواصل مع المشرف.'], 403);
        }

        // Register device session
        if ($request->device_fingerprint) {
            DeviceSession::updateOrCreate(
                ['user_id' => $user->id, 'device_fingerprint' => $request->device_fingerprint],
                [
                    'device_name'    => $request->device_name ?? 'Unknown',
                    'ip_address'     => $request->ip(),
                    'user_agent'     => $request->userAgent(),
                    'last_active_at' => now(),
                    'is_active'      => true,
                ]
            );
        }

        $token = $user->createToken($request->device_name ?? 'api-token')->plainTextToken;

        activity()->causedBy($user)->log('User logged in from ' . $request->ip());

        return response()->json([
            'user'  => [
                'id'          => $user->id,
                'name'        => $user->name,
                'email'       => $user->email,
                'roles'       => $user->getRoleNames(),
                'permissions' => $user->getAllPermissions()->pluck('name'),
            ],
            'token' => $token,
        ]);
    }

    public function register(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8|confirmed',
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
        ]);

        // Assign default role if Spatie is used
        if (class_exists(\Spatie\Permission\Models\Role::class)) {
            $user->assignRole('employee');
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'token' => $token,
            'token_type' => 'Bearer',
            'user' => $user
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        activity()->causedBy($request->user())->log('User logged out');
        $request->user()->currentAccessToken()->delete();
        return response()->json(['message' => 'تم تسجيل الخروج بنجاح.']);
    }

    public function me(Request $request): JsonResponse
    {
        $user = $request->user()->load([]);
        return response()->json([
            'id'          => $user->id,
            'name'        => $user->name,
            'email'       => $user->email,
            'roles'       => $user->getRoleNames(),
            'permissions' => $user->getAllPermissions()->pluck('name'),
        ]);
    }

    public function updateProfile(Request $request): JsonResponse
    {
        $user = $request->user();
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users,email,' . $user->id,
        ]);

        $user->update($validated);
        activity()->causedBy($user)->log('User updated profile');

        return response()->json(['message' => 'Profile updated successfully', 'user' => $user]);
    }

    public function updatePassword(Request $request): JsonResponse
    {
        $user = $request->user();
        $validated = $request->validate([
            'current_password' => 'required|string',
            'password' => 'required|string|min:8|confirmed',
        ]);

        if (!Hash::check($validated['current_password'], $user->password)) {
            throw ValidationException::withMessages([
                'current_password' => ['كلمة المرور الحالية غير صحيحة.'],
            ]);
        }

        $user->update([
            'password' => Hash::make($validated['password']),
        ]);
        
        activity()->causedBy($user)->log('User updated password');

        return response()->json(['message' => 'Password updated successfully']);
    }
}
