import { getServerSession } from 'next-auth';
import { NextResponse } from 'next/server';
import { authOptions } from './auth';

export async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return {
      error: NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 }),
      session: null,
    };
  }
  if (session.user.role !== 'ADMIN') {
    return {
      error: NextResponse.json({ success: false, message: 'Forbidden: Admin access required.' }, { status: 403 }),
      session: null,
    };
  }
  return { error: null, session };
}
