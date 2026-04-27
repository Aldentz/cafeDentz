import { query } from '@/lib/db';
import { getCurrentUser, hashPassword } from '@/lib/auth';
import { apiResponse, apiError, validateRequired } from '@/lib/utils';

// GET - List users (developer only)
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'developer') {
      return apiError('Akses ditolak', 403);
    }

    const users = await query('SELECT id, username, full_name, role, is_active, created_at, updated_at FROM users ORDER BY id ASC');
    return apiResponse({ data: users });
  } catch (error) {
    console.error('Users GET error:', error);
    return apiError('Gagal mengambil data user', 500);
  }
}

// POST - Create user (developer only)
export async function POST(request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'developer') {
      return apiError('Akses ditolak', 403);
    }

    const body = await request.json();
    const error = validateRequired(body, ['username', 'password', 'full_name', 'role']);
    if (error) return apiError(error, 400);

    // Hash password with formula
    const hashedPassword = await hashPassword(body.username, body.password);

    const result = await query(
      'INSERT INTO users (username, password, full_name, role, is_active) VALUES (?, ?, ?, ?, ?)',
      [body.username, hashedPassword, body.full_name, body.role, body.is_active ?? 1]
    );

    return apiResponse({ success: true, id: Number(result.insertId) }, 201);
  } catch (error) {
    console.error('Users POST error:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return apiError('Username sudah digunakan', 400);
    }
    return apiError('Gagal menambah user', 500);
  }
}
