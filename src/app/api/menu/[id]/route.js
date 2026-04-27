import { query, queryOne } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { apiResponse, apiError } from '@/lib/utils';

// GET - Single menu item
export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const item = await queryOne(
      `SELECT m.*, c.name as category_name FROM menu_items m 
       LEFT JOIN categories c ON m.category_id = c.id WHERE m.id = ?`, [id]
    );
    if (!item) return apiError('Menu tidak ditemukan', 404);
    return apiResponse({ data: item });
  } catch (error) {
    console.error('Menu GET by ID error:', error);
    return apiError('Gagal mengambil data menu', 500);
  }
}

// PUT - Update menu item
export async function PUT(request, { params }) {
  try {
    const user = await getCurrentUser();
    if (!user || !['admin', 'developer'].includes(user.role)) {
      return apiError('Akses ditolak', 403);
    }

    const { id } = await params;
    const body = await request.json();

    await query(
      `UPDATE menu_items SET category_id=?, name=?, description=?, price=?, image=?, is_available=?, sort_order=? WHERE id=?`,
      [body.category_id, body.name, body.description || '', body.price, body.image || null, body.is_available ?? 1, body.sort_order || 0, id]
    );

    return apiResponse({ success: true });
  } catch (error) {
    console.error('Menu PUT error:', error);
    return apiError('Gagal mengupdate menu', 500);
  }
}

// DELETE - Delete menu item
export async function DELETE(request, { params }) {
  try {
    const user = await getCurrentUser();
    if (!user || !['admin', 'developer'].includes(user.role)) {
      return apiError('Akses ditolak', 403);
    }

    const { id } = await params;
    await query('DELETE FROM menu_items WHERE id = ?', [id]);
    return apiResponse({ success: true });
  } catch (error) {
    console.error('Menu DELETE error:', error);
    return apiError('Gagal menghapus menu', 500);
  }
}
