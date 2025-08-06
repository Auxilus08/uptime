import { type NextRequest, NextResponse } from 'next/server';
import { adminAuth } from '~/lib/firebase-admin';
import { db } from '~/server/db';

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.split('Bearer ')[1];
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if Firebase Admin is configured
    if (!adminAuth) {
      return NextResponse.json({ error: 'Firebase Admin not configured' }, { status: 500 });
    }

    // Verify the Firebase ID token
    const decodedToken = await adminAuth.verifyIdToken(token);
    const { uid, email, name, picture } = decodedToken;

    // Upsert user in our database
    const user = await db.user.upsert({
      where: { id: uid },
      update: {
        email: email ?? null,
        name: (name as string) ?? null,
        photoUrl: picture ?? null,
        updatedAt: new Date(),
      },
      create: {
        id: uid,
        email: email ?? null,
        name: (name as string) ?? null,
        photoUrl: picture ?? null,
      },
    });

    return NextResponse.json({ success: true, user });
  } catch (error) {
    console.error('Error syncing user:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
