import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken } from '@/lib/auth/jwt';

// Link parent to child (student)
export async function POST(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');

    if (!token) {
      return NextResponse.json({ error: 'No authorization token provided' }, { status: 401 });
    }

    const user = await verifyToken(token);

    if (!user) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    if (user.role !== 'PARENT') {
      return NextResponse.json({ error: 'Only parents can link to children' }, { status: 403 });
    }

    const body = await request.json();
    const { childEmail, childCode } = body;

    if (!childEmail) {
      return NextResponse.json({ error: 'Child email is required' }, { status: 400 });
    }

    // Find the child (student) by email
    const childUser = await db.user.findUnique({
      where: { email: childEmail, role: 'STUDENT' },
    });

    if (!childUser) {
      return NextResponse.json({ error: 'Student not found with this email' }, { status: 404 });
    }

    // Verify child code if provided (optional security measure)
    if (childCode) {
      const childProfile = await db.studentProfile.findUnique({
        where: { userId: childUser.id },
      });

      // You could implement a verification code field in student profile
      // For now, we'll skip this verification
    }

    // Get or create parent profile
    let parentProfile = await db.parentProfile.findUnique({
      where: { userId: user.userId },
    });

    if (!parentProfile) {
      parentProfile = await db.parentProfile.create({
        data: {
          userId: user.userId,
          childIds: childUser.id,
        },
      });
    } else {
      // Update parent profile to include new child
      const existingChildIds = parentProfile.childIds?.split(',').filter(Boolean) || [];
      if (!existingChildIds.includes(childUser.id)) {
        existingChildIds.push(childUser.id);
      }

      parentProfile = await db.parentProfile.update({
        where: { id: parentProfile.id },
        data: {
          childIds: existingChildIds.join(','),
        },
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Child linked successfully',
      child: {
        id: childUser.id,
        name: childUser.name,
        email: childUser.email,
      },
    });
  } catch (error) {
    console.error('Link child error:', error);
    return NextResponse.json({ error: 'Failed to link child' }, { status: 500 });
  }
}

// Get parent's linked children
export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    const user = await verifyToken(token || '');

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (user.role !== 'PARENT') {
      return NextResponse.json({ error: 'Only parents can view linked children' }, { status: 403 });
    }

    const parentProfile = await db.parentProfile.findUnique({
      where: { userId: user.userId },
      include: {
        user: true,
      },
    });

    if (!parentProfile) {
      return NextResponse.json({ children: [] });
    }

    const childIds = parentProfile.childIds?.split(',').filter(Boolean) || [];

    if (childIds.length === 0) {
      return NextResponse.json({ children: [] });
    }

    const children = await db.user.findMany({
      where: {
        id: { in: childIds },
        role: 'STUDENT',
      },
      include: {
        studentProfile: true,
      },
    });

    return NextResponse.json({ children });
  } catch (error) {
    console.error('Fetch children error:', error);
    return NextResponse.json({ error: 'Failed to fetch children' }, { status: 500 });
  }
}

// Unlink parent from child
export async function DELETE(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');

    if (!token) {
      return NextResponse.json({ error: 'No authorization token provided' }, { status: 401 });
    }

    const user = await verifyToken(token);

    if (!user) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    if (user.role !== 'PARENT') {
      return NextResponse.json({ error: 'Only parents can unlink children' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const childId = searchParams.get('childId');

    if (!childId) {
      return NextResponse.json({ error: 'Child ID is required' }, { status: 400 });
    }

    const parentProfile = await db.parentProfile.findUnique({
      where: { userId: user.userId },
    });

    if (!parentProfile) {
      return NextResponse.json({ error: 'Parent profile not found' }, { status: 404 });
    }

    const currentChildIds = parentProfile.childIds?.split(',').filter(Boolean) || [];

    if (!currentChildIds.includes(childId)) {
      return NextResponse.json({ error: 'Child not linked to this parent' }, { status: 404 });
    }

    // Remove child from parent's list
    const newChildIds = currentChildIds.filter((id: string) => id !== childId);

    await db.parentProfile.update({
      where: { id: parentProfile.id },
      data: {
        childIds: newChildIds.join(','),
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Child unlinked successfully',
    });
  } catch (error) {
    console.error('Unlink child error:', error);
    return NextResponse.json({ error: 'Failed to unlink child' }, { status: 500 });
  }
}
