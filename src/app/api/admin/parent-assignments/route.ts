import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken } from '@/lib/auth/jwt';

// Get student-parent assignments
export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    const user = await verifyToken(token || '');

    if (!user || (user.role !== 'ADMIN' && user.role !== 'PARENT')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const parentId = searchParams.get('parentId');

    const where: any = {};

    if (user.role === 'PARENT') {
      where.parentId = user.userId;
    } else {
      // Admin can filter
      if (parentId) {
        where.parentId = parentId;
      }
    }

    const assignments = await db.parentProfile.findMany({
      where,
      include: {
        user: true,
      },
      orderBy: {
        user: {
          name: 'asc',
        },
      },
    });

    return NextResponse.json({ assignments });
  } catch (error) {
    console.error('Fetch parent assignments error:', error);
    return NextResponse.json({ error: 'Failed to fetch parent assignments' }, { status: 500 });
  }
}

// Assign student to parent (Admin only)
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

    if (user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Only admins can assign students to parents' }, { status: 403 });
    }

    const body = await request.json();
    const { studentId, parentId } = body;

    if (!studentId || !parentId) {
      return NextResponse.json({ error: 'Missing required fields: studentId and parentId are required' }, { status: 400 });
    }

    // Verify student exists
    const student = await db.user.findUnique({
      where: { id: studentId, role: 'STUDENT' },
    });

    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }

    // Verify parent exists
    const parent = await db.user.findUnique({
      where: { id: parentId, role: 'PARENT' },
    });

    if (!parent) {
      return NextResponse.json({ error: 'Parent not found' }, { status: 404 });
    }

    // Get or create parent profile
    let parentProfile = await db.parentProfile.findUnique({
      where: { userId: parentId },
    });

    if (!parentProfile) {
      parentProfile = await db.parentProfile.create({
        data: {
          userId: parentId,
          childIds: [studentId],
        },
      });
    } else {
      // Update existing parent profile
      const currentChildIds = (parentProfile.childIds as any[]) || [];
      const childIds = [...new Set([...currentChildIds, studentId])];

      parentProfile = await db.parentProfile.update({
        where: { id: parentProfile.id },
        data: {
          childIds,
        },
      });
    }

    return NextResponse.json({
      success: true,
      assignment: {
        parentId,
        childIds: parentProfile.childIds,
      },
      message: 'Student assigned to parent successfully',
    });
  } catch (error) {
    console.error('Assign student to parent error:', error);
    return NextResponse.json({ error: 'Failed to assign student to parent', details: String(error) }, { status: 500 });
  }
}
