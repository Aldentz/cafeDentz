import { queryOne } from '@/lib/db';
import { apiResponse, apiError } from '@/lib/utils';

export async function GET() {
  try {
    const today = new Date().toISOString().slice(0, 10);

    const todayOrders = await queryOne(
      'SELECT COUNT(*) as count FROM orders WHERE DATE(created_at) = $1',
      [today]
    );

    const todayRevenue = await queryOne(
      `SELECT COALESCE(SUM(amount_due), 0) as total
       FROM payments
       WHERE DATE(created_at) = $1`,
      [today]
    );

    const totalMenu = await queryOne(
      'SELECT COUNT(*) as count FROM menu_items WHERE is_available = true'
    );

    const pendingOrders = await queryOne(
      "SELECT COUNT(*) as count FROM orders WHERE status IN ('pending', 'confirmed', 'preparing')"
    );

    const topItem = await queryOne(
      `SELECT oi.menu_item_name, SUM(oi.quantity) as total_qty
       FROM order_items oi
       LEFT JOIN orders o ON oi.order_id = o.id
       WHERE DATE(o.created_at) = $1
       GROUP BY oi.menu_item_name
       ORDER BY total_qty DESC
       LIMIT 1`,
      [today]
    );

    return apiResponse({
      data: {
        today_orders: Number(todayOrders?.count || 0),
        today_revenue: Number(todayRevenue?.total || 0),
        total_menu: Number(totalMenu?.count || 0),
        pending_orders: Number(pendingOrders?.count || 0),
        top_item: topItem?.menu_item_name || '-',
      },
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    return apiError('Gagal mengambil statistik', 500);
  }
}