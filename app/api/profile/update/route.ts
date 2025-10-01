import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { postgresDB } from '@/lib/db/postgres';

export async function POST(request: NextRequest) {
  try {
    // Get the authenticated user
    const user = await requireAuth();

    const { name, email, bio } = await request.json();

    if (!name || !email) {
      return NextResponse.json(
        { success: false, error: 'Name and email are required' },
        { status: 400 }
      );
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, error: 'Please enter a valid email address' },
        { status: 400 }
      );
    }

    // Check if email is already taken by another user
    const existingUser = await postgresDB.findUserByEmail(email);
    if (existingUser && existingUser.id !== user.id) {
      return NextResponse.json(
        { success: false, error: 'Email is already taken by another user' },
        { status: 400 }
      );
    }

    // Update user profile
    const updatedUser = await postgresDB.updateUser(user.id, {
      name,
      email,
      bio: bio || null,
    });

    if (!updatedUser) {
      return NextResponse.json(
        { success: false, error: 'Failed to update profile' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        name: updatedUser.name,
        role: updatedUser.role,
        bio: updatedUser.bio,
        avatar: updatedUser.avatar,
      }
    });

  } catch (error) {
    console.error('Profile update error:', error);

    if (error instanceof Error) {
      if (error.message === 'Authentication required') {
        return NextResponse.json(
          { success: false, error: 'Authentication required' },
          { status: 401 }
        );
      }
      if (error.message === 'Insufficient permissions') {
        return NextResponse.json(
          { success: false, error: 'Insufficient permissions' },
          { status: 403 }
        );
      }
    }

    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}