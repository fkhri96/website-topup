<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    private const OTP_TTL_MINUTES = 5;

    public function register(Request $request): JsonResponse
    {
        $request->merge(['email' => strtolower(trim((string) $request->input('email')))]);

        $data = $request->validate([
            'name'     => 'required|string|max:60',
            'email'    => 'required|email|max:120|unique:users,email',
            'password' => 'required|string|min:8|confirmed',
        ]);

        $user = User::create([
            'name'     => $data['name'],
            'email'    => $data['email'],
            'password' => $data['password'],
        ]);

        $this->sendOtp($user);

        return response()->json([
            'message' => 'Kode OTP sudah dikirim ke email kamu.',
            'email'   => $user->email,
        ], 201);
    }

    public function verifyOtp(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => 'required|email',
            'code'  => 'required|digits:6',
        ]);

        $user = User::where('email', strtolower(trim($data['email'])))->first();

        if (! $user || ! $user->otp_code || ! $user->otp_expires_at) {
            throw ValidationException::withMessages([
                'code' => 'Kode tidak valid. Minta kode baru.',
            ]);
        }

        if (now()->greaterThan($user->otp_expires_at)) {
            throw ValidationException::withMessages([
                'code' => 'Kode sudah kedaluwarsa. Minta kode baru.',
            ]);
        }

        if (! hash_equals($user->otp_code, hash('sha256', $data['code']))) {
            throw ValidationException::withMessages([
                'code' => 'Kode OTP salah.',
            ]);
        }

        $user->forceFill([
            'email_verified_at' => now(),
            'otp_code'          => null,
            'otp_expires_at'    => null,
        ])->save();

        return response()->json([
            'user'  => $this->userPayload($user),
            'token' => $user->createToken('aelstr-web')->plainTextToken,
        ]);
    }

    public function resendOtp(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => 'required|email',
        ]);

        $user = User::where('email', strtolower(trim($data['email'])))->first();

        // Pesan dibuat sama supaya tidak ketahuan email mana yang terdaftar
        if ($user && ! $user->email_verified_at) {
            $this->sendOtp($user);
        }

        return response()->json([
            'message' => 'Kalau email terdaftar, kode baru sudah dikirim.',
        ]);
    }

    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email'    => 'required|email',
            'password' => 'required|string',
        ]);

        $user = User::where('email', strtolower(trim($data['email'])))->first();

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            throw ValidationException::withMessages([
                'email' => 'Email atau password salah.',
            ]);
        }

        if (! $user->email_verified_at) {
            $this->sendOtp($user);

            return response()->json([
                'message'            => 'Email belum diverifikasi. Kode OTP baru sudah dikirim.',
                'needs_verification' => true,
                'email'              => $user->email,
            ], 403);
        }

        return response()->json([
            'user'  => $this->userPayload($user),
            'token' => $user->createToken('aelstr-web')->plainTextToken,
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['ok' => true]);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json([
            'user' => $this->userPayload($request->user()),
        ]);
    }

    private function sendOtp(User $user): void
    {
        $code = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
        $ttl  = self::OTP_TTL_MINUTES;

        // Kode disimpan dalam bentuk hash, tidak bisa dibaca dari database
        $user->forceFill([
            'otp_code'       => hash('sha256', $code),
            'otp_expires_at' => now()->addMinutes($ttl),
        ])->save();

        Mail::raw(
            "Kode verifikasi AelSTR kamu: {$code}\n\n"
            . "Kode berlaku {$ttl} menit. Jangan bagikan kode ini kepada siapa pun, termasuk yang mengaku dari AelSTR.",
            fn ($message) => $message->to($user->email)->subject('Kode verifikasi AelSTR')
        );
    }

    private function userPayload(User $user): array
    {
        return [
            'id'    => $user->id,
            'name'  => $user->name,
            'email' => $user->email,
        ];
    }
}