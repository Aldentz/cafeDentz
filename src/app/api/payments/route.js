import { query, queryOne } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { apiResponse, apiError, validateRequired } from '@/lib/utils';

// POST - Process payment
export async function POST(request) {
  try {
    const user = await getCurrentUser();
    if (!user || !['kasir', 'admin', 'developer'].includes(user.role)) {
      return apiError('Akses ditolak', 403);
    }

    const body = await request.json();
    const error = validateRequired(body, ['order_id', 'payment_method', 'amount_paid']);
    if (error) return apiError(error, 400);

    // Get order
    const order = await queryOne('SELECT * FROM orders WHERE id = ?', [body.order_id]);
    if (!order) return apiError('Pesanan tidak ditemukan', 404);

    // Check if already paid
    const existingPayment = await queryOne('SELECT id FROM payments WHERE order_id = ?', [body.order_id]);
    if (existingPayment) return apiError('Pesanan sudah dibayar', 400);

    const amountDue = Number(order.total);
    const amountPaid = Number(body.amount_paid);
    const changeAmount = amountPaid - amountDue;

    if (body.payment_method === 'tunai' && amountPaid < amountDue) {
      return apiError('Jumlah pembayaran kurang', 400);
    }

    // Insert payment
    const result = await query(
      `INSERT INTO payments (order_id, payment_method, payment_detail, amount_due, amount_paid, change_amount, cashier_id) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [body.order_id, body.payment_method, body.payment_detail || null, amountDue, amountPaid, 
       body.payment_method === 'tunai' ? changeAmount : 0, user.id]
    );

    // Update order status to completed & assign cashier
    await query('UPDATE orders SET status = ?, cashier_id = ? WHERE id = ?', ['completed', user.id, body.order_id]);

    // Free table
    if (order.table_id) {
      await query('UPDATE `tables` SET status = ? WHERE id = ?', ['available', order.table_id]);
    }

    return apiResponse({
      success: true,
      id: Number(result.insertId),
      amount_due: amountDue,
      amount_paid: amountPaid,
      change_amount: body.payment_method === 'tunai' ? changeAmount : 0,
    }, 201);
  } catch (error) {
    console.error('Payment POST error:', error);
    return apiError('Gagal memproses pembayaran', 500);
  }
}

// GET - Payment list
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');
    let sql = `SELECT p.*, o.order_number, o.order_type, u.full_name as cashier_name 
               FROM payments p 
               LEFT JOIN orders o ON p.order_id = o.id 
               LEFT JOIN users u ON p.cashier_id = u.id WHERE 1=1`;
    const params = [];
    if (date) {
      sql += ' AND DATE(p.created_at) = ?';
      params.push(date);
    }
    sql += ' ORDER BY p.created_at DESC';
    const payments = await query(sql, params);
    return apiResponse({ data: payments });
  } catch (error) {
    console.error('Payments GET error:', error);
    return apiError('Gagal mengambil data pembayaran', 500);
  }
}
