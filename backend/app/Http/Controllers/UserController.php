<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    public function index(Request $request)
    {
        $users = User::latest()->get();

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'data' => $users
            ]);
        }

        return view('user.index', compact('users'));
    }

    public function create()
    {
        $roles = User::ROLES;

        return view('user.create', compact('roles'));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required','string','max:255'],
            'username' => ['required','string','max:255','unique:users,username'],
            'role' => ['required', Rule::in(User::ROLES)],
            'kelas' => $request->role === 'siswa' ? ['required','string','max:255'] : ['nullable','string','max:255'],
            'password' => ['required','min:8','confirmed'],
        ]);

        if ($validated['role'] !== 'siswa') {
            $validated['kelas'] = null;
        }

        $user = User::create($validated);

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'User berhasil ditambahkan.',
                'data' => $user
            ], 201);
        }

        return redirect()
            ->route('user.index')
            ->with('success', 'User berhasil ditambahkan.');
    }

    public function show(Request $request, User $user)
    {
        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'data' => $user
            ]);
        }

        return view('user.show', compact('user'));
    }

    public function edit(User $user)
    {
        $roles = User::ROLES;

        return view('user.edit', compact('user', 'roles'));
    }

    public function update(Request $request, User $user)
    {
        $validated = $request->validate([
            'name' => ['required','string','max:255'],
            'username' => [
                'required',
                'string',
                'max:255',
                Rule::unique('users')->ignore($user->id),
            ],
            'role' => ['required', Rule::in(User::ROLES)],
            'kelas' => $request->role === 'siswa' ? ['required','string','max:255'] : ['nullable','string','max:255'],
            'password' => ['nullable','min:8','confirmed'],
        ]);

        if ($validated['role'] !== 'siswa') {
            $validated['kelas'] = null;
        }

        if (empty($validated['password'])) {
            unset($validated['password']);
        }

        if ($request->has('is_active')) {
            $validated['is_active'] = $request->boolean('is_active');
        }

        $user->update($validated);

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'User berhasil diperbarui.',
                'data' => $user
            ]);
        }

        return redirect()
            ->route('user.index')
            ->with('success', 'User berhasil diperbarui.');
    }

    public function toggleStatus(Request $request, User $user)
    {
        $newStatus = $request->has('is_active') ? $request->boolean('is_active') : !$user->is_active;
        $user->update(['is_active' => $newStatus]);

        $statusText = $newStatus ? 'diaktifkan kembali' : 'dinonaktifkan';

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => "Akun {$user->name} berhasil {$statusText}.",
                'data' => $user
            ]);
        }

        return back()->with('success', "Akun {$user->name} berhasil {$statusText}.");
    }

    public function destroy(Request $request, User $user)
    {
        if ($user->id == auth()->id()) {
            if ($request->wantsJson()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Tidak dapat menghapus akun sendiri.'
                ], 400);
            }
            return back()->with('error', 'Tidak dapat menghapus akun sendiri.');
        }

        $user->delete();

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'User berhasil dihapus.'
            ]);
        }

        return redirect()
            ->route('user.index')
            ->with('success', 'User berhasil dihapus.');
    }
}