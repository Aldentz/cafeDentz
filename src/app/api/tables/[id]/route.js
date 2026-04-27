import { query } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { apiResponse, apiError } from '@/lib/utils';

// PUT - Update table
export async function PUT(request, { params }) {
  try {
    const user = await getCurrentUser();
    if (!user || !['admin', 'developer'].includes(user.role)) {
      return apiError('Akses ditolak', 403);
    }

    const { id } = await params;
    const body = await request.json();

    await query(
      'UPDATE `tables` SET table_number=?, capacity=?, status=?, qr_identifier=? WHERE id=?',
      [body.table_number, body.capacity, body.status || 'available', body.qr_identifier, id]
    );

    return apiResponse({ success: true });
  } catch (error) {
    console.error('Table PUT error:', error);
    return apiError('Gagal mengupdate meja', 500);
  }
}

// DELETE - Delete table
export async function DELETE(request, { params }) {
  try {
    const user = await getCurrentUser();
    if (!user || !['admin', 'developer'].includes(user.role)) {
      return apiError('Akses ditolak', 403);
    }

    const { id } = await params;
    await query('DELETE FROM `tables` WHERE id = ?', [id]);
    return apiResponse({ success: true });
  } catch (error) {
    console.error('Table DELETE error:', error);
    return apiError('Gagal menghapus meja', 500);
  }
}
