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
      `SELECT 
        DATE(p.created_at) as date, 
        COALESCE(SUM(p.amount_due), 0) as revenue 
       FROM payments p 
       WHERE DATE(p.created_at) BETWEEN $1 AND $2 
       GROUP BY DATE(p.created_at) 
       ORDER BY date ASC`,
      [startDate, endDate]
    );

    return apiResponse({
      data: result.rows.map((row) => ({
        date: new Date(row.date).toISOString().slice(0, 10),
        revenue: Number(row.revenue),
      })),
    });
  } catch (error) {
    console.error('Dashboard revenue error:', error);
    return apiError('Gagal mengambil data pendapatan', 500);
  }
}