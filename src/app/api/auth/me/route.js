import { getCurrentUser } from '@/lib/auth';
import { apiResponse, apiError } from '@/lib/utils';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return apiError('Tidak terautentikasi', 401);
    }
    return apiResponse({ user });
  } catch {
    return apiError('Tidak terautentikasi', 401);
  }
}
