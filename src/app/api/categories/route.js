import { query } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { apiResponse, apiError, validateRequired } from '@/lib/utils';

// GET - List categories
export async function GET() {
  try {
    const result = await query(
      'SELECT * FROM categories ORDER BY sort_order ASC, name ASC'
    );

    return apiResponse({
      data: result.rows,
    });
  } catch (error) {
    console.error('Categories GET error:', error);
    return apiError('Gagal mengambil data kategori', 500);
  }
}

// POST - Create category
export async function POST(request) {
  try {
    const user = await getCurrentUser();
    if (!user || !['admin', 'developer'].includes(user.role)) {
      return apiError('Akses ditolak', 403);
    }

    const body = await request.json();
    const error = validateRequired(body, ['name']);
    if (error) return apiError(error, 400);

    const result = await query(
      `INSERT INTO categories 
      (name, description, icon, sort_order, is_active) 
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id`,
      [
        body.name,
        body.description || '',
        body.icon || '🍽️',
        body.sort_order || 0,
        body.is_active ?? true,
      ]
    );

    return apiResponse(
      {
        success: true,
        id: result.rows[0].id,
      },
      201
    );
  } catch (error) {
    console.error('Categories POST error:', error);
    return apiError('Gagal menambah kategori', 500);
  }
}