<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AuthController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function loginpage()
    {
        return view('auth.login');
    }

    /**
     * Handle login for web and API.
     */
    public function login(Request $request)
    {
        $credentials = $request->only('username', 'password');

        if (Auth::attempt($credentials)) {
            $user = Auth::user();

            if (isset($user->is_active) && !$user->is_active) {
                Auth::logout();
                $blockedMsg = "kamu menghilangkan barang silahkan konfirmasi langsung ke staff atau kepala sarpras";
                if ($request->wantsJson()) {
                    return response()->json([
                        'success' => false,
                        'message' => $blockedMsg,
                        'is_blocked' => true
                    ], 403);
                }
                return back()->withErrors(['username' => $blockedMsg]);
            }

            if ($request->wantsJson()) {
                $token = $user->createToken('auth_token')->plainTextToken;
                return response()->json([
                    'success' => true,
                    'message' => 'Login berhasil',
                    'token' => $token,
                    'token_type' => 'Bearer',
                    'user' => $user
                ]);
            }

            $request->session()->regenerate();
            return redirect()->route('dashboard');
        }

        if ($request->wantsJson()) {
            return response()->json([
                'success' => false,
                'message' => 'Username atau password salah.'
            ], 401);
        }

        return back()->withErrors(['username' => 'username atau password salah.']);
    }

    /**
     * Handle logout for web and API.
     */
    public function logout(Request $request)
    {
        if ($request->user() && method_exists($request->user(), 'currentAccessToken') && $request->user()->currentAccessToken()) {
            $request->user()->currentAccessToken()->delete();
        }

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'Logout berhasil'
            ]);
        }

        Auth::logout();
        return redirect()->route('login');
    }
}

