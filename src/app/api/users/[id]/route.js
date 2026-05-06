import { query } from '@/lib/db';
import { getCurrentUser, hashPassword } from '@/lib/auth';
import { apiResponse, apiError } from '@/lib/utils';

// PUT - Update user
export async function PUT(request, { params }) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'developer') {
      return apiError('Akses ditolak', 403);
    }

    const { id } = await params;
    const body = await request.json();

    if (body.password) {
      const hashedPassword = await hashPassword(body.username, body.password);
      await query(
        'UPDATE users SET username=?, password=?, full_name=?, role=?, is_active=? WHERE id=?',
        [body.username, hashedPassword, body.full_name, body.role, body.is_active ?? 1, id]
      );
    } else {
      await query(
        'UPDATE users SET username=?, full_name=?, role=?, is_active=? WHERE id=?',
        [body.username, body.full_name, body.role, body.is_active ?? 1, id]
      );
    }

    return apiResponse({ success: true });
  } catch (error) {
    console.error('User PUT error:', error);
    return apiError('Gagal mengupdate user', 500);
  }
}

// DELETE - Delete user
export async function DELETE(request, { params }) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'developer') {
      return apiError('Akses ditolak', 403);
    }

    const { id } = await params;

    // Prevent deleting self
    if (Number(id) === user.id) {
      return apiError('Tidak bisa menghapus akun sendiri', 400);
    }

    // Prevent deleting developer users
    const targetUser = await queryOne('SELECT role FROM users WHERE id = ?', [id]);
    if (!targetUser) {
      return apiError('User tidak ditemukan', 404);
    }
    if (targetUser.role === 'developer') {
      return apiError('Tidak bisa menghapus user dengan role Developer', 400);
    }

    await query('DELETE FROM users WHERE id = ?', [id]);
    return apiResponse({ success: true });
  } catch (error) {
    console.error('User DELETE error:', error);
    return apiError('Gagal menghapus user', 500);
  }
}
