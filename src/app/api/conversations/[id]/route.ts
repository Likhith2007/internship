import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import connectToDatabase from '@/lib/mongodb';
import Conversation from '@/models/Conversation';
import { cookies } from 'next/headers';

async function getUserId() {
  const token = (await cookies()).get('auth_token')?.value;
  if (!token) return null;
  try {
    const jwtSecret = process.env.JWT_SECRET || 'fallback_secret_key_change_me_in_prod';
    const decoded = jwt.verify(token, jwtSecret) as { userId: string };
    return decoded.userId;
  } catch {
    return null;
  }
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

  const { id } = await params;

  await connectToDatabase();
  const conversation = await Conversation.findOne({ _id: id, userId });
  
  if (!conversation) {
    return NextResponse.json({ message: 'Not found' }, { status: 404 });
  }

  return NextResponse.json(conversation);
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

  const { id } = await params;

  await connectToDatabase();
  const deleted = await Conversation.findOneAndDelete({ _id: id, userId });
  
  if (!deleted) return NextResponse.json({ message: 'Not found or unauthorized' }, { status: 404 });

  return NextResponse.json({ message: 'Deleted successfully' });
}
