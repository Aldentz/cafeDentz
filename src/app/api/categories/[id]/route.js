import { query } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { apiResponse, apiError } from '@/lib/utils';

// PUT - Update category
export async function PUT(request, { params }) {
  try {
    const user = await getCurrentUser();
    if (!user || !['admin', 'developer'].includes(user.role)) {
      return apiError('Akses ditolak', 403);
    }

    const { id } = await params;
    const body = await request.json();

    await query(
      'UPDATE categories SET name=?, description=?, icon=?, sort_order=?, is_active=? WHERE id=?',
      [body.name, body.description || '', body.icon || '🍽️', body.sort_order || 0, body.is_active ?? 1, id]
    );

    return apiResponse({ success: true });
  } catch (error) {
    console.error('Category PUT error:', error);
    return apiError('Gagal mengupdate kategori', 500);
  }
}

// DELETE - Delete category
export async function DELETE(request, { params }) {
  try {
    const user = await getCurrentUser();
    if (!user || !['admin', 'developer'].includes(user.role)) {
      return apiError('Akses ditolak', 403);
    }

    const { id } = await params;
    await query('DELETE FROM categories WHERE id = ?', [id]);
    return apiResponse({ success: true });
  } catch (error) {
    console.error('Category DELETE error:', error);
    return apiError('Gagal menghapus kategori', 500);
  }
}
