import { query, queryOne } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { apiResponse, apiError } from '@/lib/utils';

// GET - All settings as key-value object
export async function GET() {
  try {
    const result = await query(
      'SELECT setting_key, setting_value FROM settings'
    );

    const data = {};

    for (const row of result.rows) {
      data[row.setting_key] = row.setting_value;
    }

    return apiResponse({ data });
  } catch (error) {
    console.error('Settings GET error:', error);
    return apiError('Gagal mengambil pengaturan', 500);
  }
}

// PUT - Update settings
export async function PUT(request) {
  try {
    const user = await getCurrentUser();

    if (!user || !['admin', 'developer'].includes(user.role)) {
      return apiError('Akses ditolak', 403);
    }

    const body = await request.json();

    for (const [key, value] of Object.entries(body)) {
      const existing = await queryOne(
        'SELECT id FROM settings WHERE setting_key = $1',
        [key]
      );

      if (existing) {
        await query(
          'UPDATE settings SET setting_value = $1 WHERE setting_key = $2',
          [value, key]
        );
      } else {
        await query(
          'INSERT INTO settings (setting_key, setting_value) VALUES ($1, $2)',
          [key, value]
        );
      }
    }

    return apiResponse({
      success: true,
    });
  } catch (error) {
    console.error('Settings PUT error:', error);
    return apiError('Gagal mengupdate pengaturan', 500);
  }
}