import { query, queryOne } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { apiResponse, apiError } from '@/lib/utils';

const validTransitions = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['preparing', 'cancelled'],
  preparing: ['ready', 'cancelled'],
  ready: ['completed'],
  completed: [],
  cancelled: [],
};

// GET - Order detail with items
export async function GET(request, { params }) {
  try {
    const { id } = await params;

    const order = await queryOne(
      `SELECT 
        o.*, 
        t.table_number, 
        u.full_name AS cashier_name 
       FROM orders o 
       LEFT JOIN tables t ON o.table_id = t.id 
       LEFT JOIN users u ON o.cashier_id = u.id 
       WHERE o.id = $1`,
      [id]
    );

    if (!order) return apiError('Pesanan tidak ditemukan', 404);

    const itemsResult = await query(
      'SELECT * FROM order_items WHERE order_id = $1',
      [id]
    );

    const payment = await queryOne(
      'SELECT * FROM payments WHERE order_id = $1',
      [id]
    );

    return apiResponse({
      data: {
        ...order,
        items: itemsResult.rows,
        payment,
      },
    });
  } catch (error) {
    console.error('Order GET by ID error:', error);
    return apiError('Gagal mengambil detail pesanan', 500);
  }
}

// PUT - Update order status with validation
export async function PUT(request, { params }) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError('Akses ditolak', 403);

    const { id } = await params;
    const body = await request.json();

    if (body.status) {
      const order = await queryOne(
        'SELECT status, table_id FROM orders WHERE id = $1',
        [id]
      );

      if (!order) return apiError('Pesanan tidak ditemukan', 404);

      const allowed = validTransitions[order.status] || [];

      if (!allowed.includes(body.status)) {
        return apiError(
          `Tidak bisa mengubah status dari "${order.status}" ke "${body.status}"`,
          400
        );
      }

      const userRole = user.role;

      if (userRole === 'kasir') {
        if (!['confirmed', 'cancelled'].includes(body.status)) {
          return apiError(
            'Kasir hanya bisa mengonfirmasi atau membatalkan pesanan',
            403
          );
        }
      }

      if (userRole === 'dapur') {
        if (!['preparing', 'ready'].includes(body.status)) {
          return apiError(
            'Dapur hanya bisa memproses dan menyelesaikan pesanan',
            403
          );
        }
      }

      await query(
        'UPDATE orders SET status = $1, cashier_id = $2 WHERE id = $3',
        [body.status, user.id, id]
      );

      if (body.status === 'cancelled' && order.table_id) {
        await query(
          'UPDATE tables SET status = $1 WHERE id = $2',
          ['available', order.table_id]
        );
      }
    }

    return apiResponse({
      success: true,
    });
  } catch (error) {
    console.error('Order PUT error:', error);
    return apiError('Gagal mengupdate pesanan', 500);
  }
}