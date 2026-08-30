import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import connectToDatabase from '@/lib/mongodb';
import User from '@/models/User';
import { cookies } from 'next/headers';

export async function GET() {
  try {
    const token = (await cookies()).get('auth_token')?.value;

    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const jwtSecret = process.env.JWT_SECRET || 'fallback_secret_key_change_me_in_prod';
    const decoded = jwt.verify(token, jwtSecret) as { userId: string };

    await connectToDatabase();

    const user = await User.findById(decoded.userId).select('-password');
    if (!user) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ 
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        onboarded: user.onboarded
      } 
    }, { status: 200 });

  } catch (error: any) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }
}

export async function PUT(req: Request) {
  try {
    const token = (await cookies()).get('auth_token')?.value;

    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const jwtSecret = process.env.JWT_SECRET || 'fallback_secret_key_change_me_in_prod';
    const decoded = jwt.verify(token, jwtSecret) as { userId: string };

    const { name, onboarded, goals } = await req.json();

    await connectToDatabase();

    const updatedUser = await User.findByIdAndUpdate(
      decoded.userId,
      { $set: { ...(name && {name}), ...(onboarded !== undefined && {onboarded}), ...(goals && {goals}) } },
      { new: true }
    ).select('-password');

    return NextResponse.json({ 
      user: {
        id: updatedUser._id.toString(),
        name: updatedUser.name,
        email: updatedUser.email,
        onboarded: updatedUser.onboarded
      } 
    }, { status: 200 });

  } catch (error: any) {
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE() {
  // Logout
  (await cookies()).delete('auth_token');
  return NextResponse.json({ message: 'Logged out' }, { status: 200 });
}
