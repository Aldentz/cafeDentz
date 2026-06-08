import { query } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { apiResponse, apiError, validateRequired } from '@/lib/utils';

// GET - List tables
export async function GET() {
  try {
    const result = await query('SELECT * FROM tables ORDER BY table_number ASC');

    return apiResponse({
      data: result.rows,
    });
  } catch (error) {
    console.error('Tables GET error:', error);
    return apiError('Gagal mengambil data meja', 500);
  }
}

// POST - Create table
export async function POST(request) {
  try {
    const user = await getCurrentUser();
    if (!user || !['admin', 'developer'].includes(user.role)) {
      return apiError('Akses ditolak', 403);
    }

    const body = await request.json();
    const error = validateRequired(body, [
      'table_number',
      'capacity',
      'qr_identifier',
    ]);
    if (error) return apiError(error, 400);

    const result = await query(
      `INSERT INTO tables 
      (table_number, capacity, status, qr_identifier) 
      VALUES ($1, $2, $3, $4)
      RETURNING id`,
      [
        body.table_number,
        body.capacity,
        body.status || 'available',
        body.qr_identifier,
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
    console.error('Tables POST error:', error);
    return apiError('Gagal menambah meja', 500);
  }
}