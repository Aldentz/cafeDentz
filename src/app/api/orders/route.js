import { query, queryOne } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { apiResponse, apiError, generateOrderNumber } from '@/lib/utils';

// GET - List orders
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const date = searchParams.get('date');
    const limit = searchParams.get('limit') || 50;
    const since_id = searchParams.get('since_id'); // For polling: get orders newer than this ID

    let sql = `SELECT o.*, t.table_number, u.full_name as cashier_name 
               FROM orders o 
               LEFT JOIN \`tables\` t ON o.table_id = t.id 
               LEFT JOIN users u ON o.cashier_id = u.id WHERE 1=1`;
    const params = [];

    if (status) {
      sql += ' AND o.status = ?';
      params.push(status);
    }
    if (date) {
      sql += ' AND DATE(o.created_at) = ?';
      params.push(date);
    }
    if (since_id) {
      sql += ' AND o.id > ?';
      params.push(Number(since_id));
    }
    sql += ' ORDER BY o.created_at DESC LIMIT ?';
    params.push(Number(limit));

    const orders = await query(sql, params);

    // Fetch order items for each order
    for (const order of orders) {
      const items = await query('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
      order.items = items;
    }

    return apiResponse({ data: orders });
  } catch (error) {
    console.error('Orders GET error:', error);
    return apiError('Gagal mengambil data pesanan', 500);
  }
}

// POST - Create new order
export async function POST(request) {
  try {
    const body = await request.json();

    if (!body.items || body.items.length === 0) {
      return apiError('Pesanan harus memiliki minimal 1 item', 400);
    }

    // IMPROVEMENT: Validate table exists and is available for dine_in
    if (body.table_id && body.order_type === 'dine_in') {
      const table = await queryOne('SELECT * FROM `tables` WHERE id = ?', [body.table_id]);
      if (!table) {
        return apiError('Meja tidak ditemukan', 404);
      }
      if (table.status !== 'available') {
        return apiError('Meja sedang terpakai', 400);
      }
    }

    const orderNumber = generateOrderNumber();

    // Calculate totals
    let subtotal = 0;
    for (const item of body.items) {
      subtotal += item.price * item.quantity;
    }
    const tax = 0;
    const total = subtotal + tax;

    // Get cashier from token if available
    const user = await getCurrentUser();
    const cashierId = user ? user.id : null;

    // Insert order
    const result = await query(
      `INSERT INTO orders (order_number, table_id, order_type, customer_name, status, subtotal, tax, total, notes, cashier_id) 
       VALUES (?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?)`,
      [orderNumber, body.table_id || null, body.order_type || 'dine_in', body.customer_name || 'Customer',
       subtotal, tax, total, body.notes || '', cashierId]
    );

    const orderId = Number(result.insertId);

    // Insert order items
    for (const item of body.items) {
      await query(
        `INSERT INTO order_items (order_id, menu_item_id, menu_item_name, quantity, price, subtotal, notes) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [orderId, item.menu_item_id, item.name, item.quantity, item.price, item.price * item.quantity, item.notes || '']
      );
    }

    // Update table status if dine_in
    if (body.table_id && body.order_type === 'dine_in') {
      await query('UPDATE `tables` SET status = ? WHERE id = ?', ['occupied', body.table_id]);
    }

    return apiResponse({ success: true, id: orderId, order_number: orderNumber }, 201);
  } catch (error) {
    console.error('Orders POST error:', error);
    return apiError('Gagal membuat pesanan', 500);
  }
}
