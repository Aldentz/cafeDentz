import { query } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { apiResponse, apiError, validateRequired } from '@/lib/utils';

// GET - List all menu items (public)
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    const available = searchParams.get('available');

    let sql = `SELECT m.*, c.name as category_name FROM menu_items m 
               LEFT JOIN categories c ON m.category_id = c.id WHERE 1=1`;
    const params = [];

    if (category) {
      sql += ' AND m.category_id = ?';
      params.push(category);
    }
    if (search) {
      sql += ' AND (m.name LIKE ? OR m.description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    if (available === '1') {
      sql += ' AND m.is_available = 1';
    }

    sql += ' ORDER BY m.sort_order ASC, m.name ASC';

    const items = await query(sql, params);
    return apiResponse({ data: items });
  } catch (error) {
    console.error('Menu GET error:', error);
    return apiError('Gagal mengambil data menu', 500);
  }
}

// POST - Create menu item (admin, developer)
export async function POST(request) {
  try {
    const user = await getCurrentUser();
    if (!user || !['admin', 'developer'].includes(user.role)) {
      return apiError('Akses ditolak', 403);
    }

    const body = await request.json();
    const error = validateRequired(body, ['name', 'price', 'category_id']);
    if (error) return apiError(error, 400);

    const result = await query(
      `INSERT INTO menu_items (category_id, name, description, price, image, is_available, sort_order) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [body.category_id, body.name, body.description || '', body.price, body.image || null, body.is_available ?? 1, body.sort_order || 0]
    );

    return apiResponse({ success: true, id: Number(result.insertId) }, 201);
  } catch (error) {
    console.error('Menu POST error:', error);
    return apiError('Gagal menambah menu', 500);
  }
}
