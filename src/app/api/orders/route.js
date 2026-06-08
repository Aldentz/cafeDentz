import { query } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { apiResponse, apiError, validateRequired } from '@/lib/utils';

// GET - List orders
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    let sql = `
      SELECT 
        o.*,
        t.table_number,
        u.full_name AS cashier_name
      FROM orders o
      LEFT JOIN tables t ON o.table_id = t.id
      LEFT JOIN users u ON o.cashier_id = u.id
      WHERE 1=1
    `;

    const params = [];

    if (status) {
      params.push(status);
      sql += ` AND o.status = $${params.length}`;
    }

    sql += ` ORDER BY o.created_at DESC`;

    const result = await query(sql, params);

    return apiResponse({
      data: result.rows,
    });
  } catch (error) {
    console.error('Orders GET error:', error);
    return apiError('Gagal mengambil data pesanan', 500);
  }
}

// POST - Create order
export async function POST(request) {
  try {
    const body = await request.json();

    if (!body.items || !Array.isArray(body.items) || body.items.length === 0) {
      return apiError('Item pesanan tidak boleh kosong', 400);
    }

    const error = validateRequired(body, ['order_type']);
    if (error) return apiError(error, 400);

    let subtotal = 0;

    for (const item of body.items) {
      const menuResult = await query(
        'SELECT id, name, price FROM menu_items WHERE id = $1 AND is_available = true',
        [item.menu_item_id]
      );

      const menu = menuResult.rows[0];

      if (!menu) {
        return apiError(`Menu dengan ID ${item.menu_item_id} tidak ditemukan`, 400);
      }

      const quantity = Number(item.quantity || 1);
      const price = Number(menu.price);
      subtotal += price * quantity;
    }

    const tax = 0;
    const total = subtotal + tax;

    const orderNumber = `ORD-${Date.now()}`;

    let cashierId = null;
    try {
      const user = await getCurrentUser();
      cashierId = user ? user.id : null;
    } catch {
      cashierId = null;
    }

    const orderResult = await query(
      `INSERT INTO orders 
      (order_number, table_id, order_type, customer_name, status, subtotal, tax, total, notes, cashier_id)
      VALUES ($1, $2, $3, $4, 'pending', $5, $6, $7, $8, $9)
      RETURNING id`,
      [
        orderNumber,
        body.table_id || null,
        body.order_type || 'dine_in',
        body.customer_name || 'Customer',
        subtotal,
        tax,
        total,
        body.notes || '',
        cashierId,
      ]
    );

    const orderId = orderResult.rows[0].id;

    for (const item of body.items) {
      const menuResult = await query(
        'SELECT id, name, price FROM menu_items WHERE id = $1',
        [item.menu_item_id]
      );

      const menu = menuResult.rows[0];

      if (!menu) continue;

      const quantity = Number(item.quantity || 1);
      const unitPrice = Number(menu.price);
      const subtotalItem = unitPrice * quantity;

      await query(
        `INSERT INTO order_items 
        (order_id, menu_item_id, menu_item_name, quantity, unit_price, subtotal, notes)
        VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          orderId,
          item.menu_item_id,
          menu.name,
          quantity,
          unitPrice,
          subtotalItem,
          item.notes || '',
        ]
      );
    }

    if (body.table_id) {
      await query(
        `UPDATE tables SET status = 'occupied' WHERE id = $1`,
        [body.table_id]
      );
    }

    return apiResponse(
      {
        success: true,
        order_id: orderId,
        order_number: orderNumber,
        total,
      },
      201
    );
  } catch (error) {
    console.error('Orders POST error:', error);
    return apiError('Gagal membuat pesanan', 500);
  }
}