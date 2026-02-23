import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { createToken, hashPassword } from '@/lib/auth/jwt';
import { UserRole } from '@prisma/client';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, name, role } = body;

    // Validation
    if (!email || !password || !name || !role) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await db.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 400 }
      );
    }

    // Validate role
    const validRoles = ['STUDENT', 'TEACHER', 'ADMIN', 'PARENT'];
    if (!validRoles.includes(role)) {
      return NextResponse.json(
        { error: 'Invalid role specified' },
        { status: 400 }
      );
    }

    // Create user
    const user = await db.user.create({
      data: {
        email,
        password: hashPassword(password),
        name,
        role: role as UserRole,
        isVerified: true,
      },
    });

    // Create role-specific profile
    if (role === 'STUDENT') {
      await db.studentProfile.create({
        data: {
          userId: user.id,
          gradeLevel: 'Grade 1',
        },
      });
    } else if (role === 'TEACHER') {
      await db.teacherProfile.create({
        data: {
          userId: user.id,
          subjects: ['General'],
          gradeLevels: ['Elementary'],
        },
      });
    } else if (role === 'PARENT') {
      await db.parentProfile.create({
        data: {
          userId: user.id,
        },
      });
    }

    // Create JWT token
    const token = await createToken({
      userId: user.id,
      email: user.email,
      role: user.role as any,
      name: user.name || '',
    });

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      token,
    });
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { 
        error: error instanceof Error ? error.message : 'Registration failed' 
      },
      { status: 500 }
    );
  }
}
