import { query } from '@/lib/db';
import { apiResponse, apiError } from '@/lib/utils';

// POST - Batch update menu images
export async function POST(request) {
  try {
    const body = await request.json();
    const { updates } = body; // [{id, image}]
    
    if (!updates || !Array.isArray(updates)) {
      return apiError('Invalid data', 400);
    }

    for (const item of updates) {
      await query('UPDATE menu_items SET image = ? WHERE id = ?', [item.image, item.id]);
    }

    return apiResponse({ success: true, updated: updates.length });
  } catch (error) {
    console.error('Batch image update error:', error);
    return apiError('Gagal update gambar', 500);
  }
}
