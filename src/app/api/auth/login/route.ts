import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { createToken, comparePassword } from '@/lib/auth/jwt';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    // Validation
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Find user
    const user = await db.user.findUnique({
      where: { email },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Verify password
    const isPasswordValid = comparePassword(password, user.password);

    if (!isPasswordValid) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Create JWT token
    const token = await createToken({
      userId: user.id,
      email: user.email,
      role: user.role as any,
      name: user.name || '',
    });

    // Get profile data based on role
    let profileData = {};
    if (user.role === 'STUDENT') {
      const studentProfile = await db.studentProfile.findUnique({
        where: { userId: user.id },
      });
      profileData = studentProfile || {};
    } else if (user.role === 'TEACHER') {
      const teacherProfile = await db.teacherProfile.findUnique({
        where: { userId: user.id },
      });
      profileData = teacherProfile || {};
    } else if (user.role === 'PARENT') {
      const parentProfile = await db.parentProfile.findUnique({
        where: { userId: user.id },
      });
      profileData = parentProfile || {};
    }

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
        ...profileData,
      },
      token,
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { 
        error: error instanceof Error ? error.message : 'Login failed' 
      },
      { status: 500 }
    );
  }
}
