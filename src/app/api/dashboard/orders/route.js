import { query } from '@/lib/db';
import { apiResponse, apiError } from '@/lib/utils';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);

    const startDate =
      searchParams.get('start') ||
      new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
        .toISOString()
        .slice(0, 10);

    const endDate =
      searchParams.get('end') ||
      new Date().toISOString().slice(0, 10);

    const result = await query(
      `SELECT DATE(created_at) as date, COUNT(*) as count 
       FROM orders 
       WHERE DATE(created_at) BETWEEN $1 AND $2 
       GROUP BY DATE(created_at) 
       ORDER BY date ASC`,
      [startDate, endDate]
    );

    return apiResponse({
      data: result.rows.map((row) => ({
        date: new Date(row.date).toISOString().slice(0, 10),
        count: Number(row.count),
      })),
    });
  } catch (error) {
    console.error('Dashboard orders error:', error);
    return apiError('Gagal mengambil data order', 500);
  }
}