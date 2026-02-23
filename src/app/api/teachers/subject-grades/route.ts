import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken } from '@/lib/auth/jwt';

// Create a teacher subject/grade assignment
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

    if (user.role !== 'TEACHER' && user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { teacherId, subject, gradeLevel, isPrimary } = body;

    if (!teacherId || !subject || !gradeLevel) {
      return NextResponse.json(
        { error: 'Missing required fields: teacherId, subject, and gradeLevel' },
        { status: 400 }
      );
    }

    // Check if this assignment already exists
    const existing = await db.teacherSubjectGrade.findFirst({
      where: {
        teacherId,
        subject,
        gradeLevel,
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'This subject and grade assignment already exists for this teacher' },
        { status: 400 }
      );
    }

    const assignment = await db.teacherSubjectGrade.create({
      data: {
        teacherId,
        subject,
        gradeLevel,
        isPrimary: isPrimary !== undefined ? isPrimary : false,
      },
    });

    return NextResponse.json({ success: true, assignment });
  } catch (error) {
    console.error('Create teacher subject/grade error:', error);
    return NextResponse.json(
      { error: 'Failed to create teacher subject/grade assignment', details: String(error) },
      { status: 500 }
    );
  }
}

// Get teacher subject/grade assignments
export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    const user = await verifyToken(token || '');

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const teacherId = searchParams.get('teacherId') || user.userId;

    const assignments = await db.teacherSubjectGrade.findMany({
      where: { teacherId },
      orderBy: [
        { isPrimary: 'desc' },
        { subject: 'asc' },
        { gradeLevel: 'asc' },
      ],
    });

    return NextResponse.json({ assignments });
  } catch (error) {
    console.error('Fetch teacher subject/grade assignments error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch teacher subject/grade assignments' },
      { status: 500 }
    );
  }
}

// Delete a teacher subject/grade assignment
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

    if (user.role !== 'TEACHER' && user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Missing assignment id' }, { status: 400 });
    }

    await db.teacherSubjectGrade.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete teacher subject/grade error:', error);
    return NextResponse.json(
      { error: 'Failed to delete teacher subject/grade assignment' },
      { status: 500 }
    );
  }
}
