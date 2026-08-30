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

export async function GET(req: Request) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

  await connectToDatabase();
  // We only fetch the ID, title, and updatedAt for the sidebar
  const conversations = await Conversation.find({ userId })
    .select('_id title updatedAt')
    .sort({ updatedAt: -1 });
  
  return NextResponse.json(conversations);
}

export async function POST(req: Request) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

  const { title } = await req.json();
  
  await connectToDatabase();
  const newConversation = await Conversation.create({
    userId,
    title: title || 'New Conversation',
    messages: []
  });

  return NextResponse.json(newConversation, { status: 201 });
}
