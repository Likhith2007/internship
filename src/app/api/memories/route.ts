import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import connectToDatabase from '@/lib/mongodb';
import Memory from '@/models/Memory';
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
  const memories = await Memory.find({ userId }).sort({ createdAt: -1 });
  
  return NextResponse.json(memories.map(m => ({
    id: m._id.toString(),
    content: m.content,
    type: m.type
  })));
}

export async function POST(req: Request) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

  const { content, type } = await req.json();
  
  await connectToDatabase();
  const newMemory = await Memory.create({
    userId,
    content,
    type
  });

  return NextResponse.json({
    id: newMemory._id.toString(),
    content: newMemory.content,
    type: newMemory.type
  }, { status: 201 });
}

export async function DELETE(req: Request) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');

  if (!id) return NextResponse.json({ message: 'Missing memory ID' }, { status: 400 });

  await connectToDatabase();
  const deleted = await Memory.findOneAndDelete({ _id: id, userId });
  
  if (!deleted) return NextResponse.json({ message: 'Not found or unauthorized' }, { status: 404 });

  return NextResponse.json({ message: 'Deleted successfully' });
}
