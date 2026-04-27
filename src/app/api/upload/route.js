import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { getCurrentUser } from '@/lib/auth';
import { apiResponse, apiError } from '@/lib/utils';

export async function POST(request) {
  try {
    const user = await getCurrentUser();
    if (!user || !['admin', 'developer'].includes(user.role)) {
      return apiError('Akses ditolak', 403);
    }

    const formData = await request.formData();
    const file = formData.get('file');

    if (!file) {
      return apiError('File tidak ditemukan', 400);
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      return apiError('Tipe file tidak didukung. Gunakan JPG, PNG, GIF, atau WebP', 400);
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      return apiError('Ukuran file maksimal 5MB', 400);
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Generate unique filename
    const ext = path.extname(file.name);
    const filename = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}${ext}`;

    // Ensure upload directory exists
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    await mkdir(uploadDir, { recursive: true });

    // Save file
    const filepath = path.join(uploadDir, filename);
    await writeFile(filepath, buffer);

    return apiResponse({ success: true, url: `/uploads/${filename}` }, 201);
  } catch (error) {
    console.error('Upload error:', error);
    return apiError('Gagal mengupload file', 500);
  }
}
