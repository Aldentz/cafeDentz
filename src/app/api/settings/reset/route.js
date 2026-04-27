import { query } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { apiResponse, apiError } from '@/lib/utils';

// POST - Reset transaction data (developer only)
export async function POST(request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'developer') {
      return apiError('Akses ditolak. Hanya developer yang bisa reset data.', 403);
    }

    const body = await request.json();
    const { type } = body; // 'transactions' or 'all'

    if (type === 'transactions') {
      // Reset orders, order_items, payments only
      await query('SET FOREIGN_KEY_CHECKS = 0');
      await query('TRUNCATE TABLE payments');
      await query('TRUNCATE TABLE order_items');
      await query('TRUNCATE TABLE orders');
      await query('SET FOREIGN_KEY_CHECKS = 1');
      await query("UPDATE `tables` SET status = 'available'");

      return apiResponse({ success: true, message: 'Data transaksi berhasil direset' });
    }

    if (type === 'all') {
      // Reset everything except users and settings
      await query('SET FOREIGN_KEY_CHECKS = 0');
      await query('TRUNCATE TABLE payments');
      await query('TRUNCATE TABLE order_items');
      await query('TRUNCATE TABLE orders');
      await query('SET FOREIGN_KEY_CHECKS = 1');
      await query("UPDATE `tables` SET status = 'available'");

      return apiResponse({ success: true, message: 'Semua data transaksi berhasil direset' });
    }

    return apiError('Tipe reset tidak valid', 400);
  } catch (error) {
    console.error('Reset data error:', error);
    return apiError('Gagal mereset data', 500);
  }
}
