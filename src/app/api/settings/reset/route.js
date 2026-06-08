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
    const { type } = body;

    if (type === 'transactions' || type === 'all') {
      await query(`
        TRUNCATE TABLE payments, order_items, orders
        RESTART IDENTITY CASCADE
      `);

      await query("UPDATE tables SET status = 'available'");

      return apiResponse({
        success: true,
        message:
          type === 'transactions'
            ? 'Data transaksi berhasil direset'
            : 'Semua data transaksi berhasil direset',
      });
    }

    return apiError('Tipe reset tidak valid', 400);
  } catch (error) {
    console.error('Reset data error:', error);
    return apiError('Gagal mereset data', 500);
  }
}