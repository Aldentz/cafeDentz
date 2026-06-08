import { queryOne } from '@/lib/db';
import { verifyPassword, generateToken } from '@/lib/auth';
import { apiResponse, apiError } from '@/lib/utils';
import { cookies } from 'next/headers';

export async function POST(request) {
  try {
    const { username, password } = await request.json();

    if (!username || !password) {
      return apiError('Username dan password wajib diisi', 400);
    }

    // Find user
    const user = await queryOne(
  'SELECT * FROM users WHERE username = $1 AND is_active = true',
  [username]
);
    if (!user) {
      return apiError('Username atau password salah', 401);
    }

    // Verify password (formula: username + !@#$% + password)
    const isValid = await verifyPassword(username, password, user.password);
    if (!isValid) {
      return apiError('Username atau password salah', 401);
    }

    // Generate JWT token
    const token = await generateToken(user);

    // Set cookie
    const cookieStore = await cookies();
    cookieStore.set('auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24, // 24 hours
      path: '/',
    });

    return apiResponse({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        full_name: user.full_name,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return apiError('Terjadi kesalahan server', 500);
  }
}
