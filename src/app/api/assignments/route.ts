import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken } from '@/lib/auth/jwt';

// Create a new assignment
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
      return NextResponse.json({ error: 'Unauthorized - TEACHER or ADMIN role required' }, { status: 401 });
    }

    const body = await request.json();
    const { title, description, instructions, lessonId, maxScore, dueDate, allowLate, subject, gradeLevel } = body;

    if (!title) {
      return NextResponse.json({ error: 'Missing required field: title' }, { status: 400 });
    }

    // Create assignment
    const assignment = await db.assignment.create({
      data: {
        title,
        description: description || '',
        instructions: instructions || '',
        lessonId: lessonId || null,
        maxScore: maxScore || 100,
        dueDate: dueDate ? new Date(dueDate) : null,
        allowLate: allowLate !== undefined ? allowLate : true,
        createdBy: user.userId,
        isPublished: false,
      },
    });

    return NextResponse.json({ success: true, assignment });
  } catch (error) {
    console.error('Create assignment error:', error);
    return NextResponse.json({ error: 'Failed to create assignment', details: String(error) }, { status: 500 });
  }
}

// Get assignments for a teacher
export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    const user = await verifyToken(token || '');

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const lessonId = searchParams.get('lessonId');

    let assignments;

    if (user.role === 'TEACHER') {
      // Teachers see only their assignments
      const where: any = { createdBy: user.userId };

      if (lessonId) {
        where.lessonId = lessonId;
      }

      assignments = await db.assignment.findMany({
        where,
        include: {
          lesson: true,
          submissions: true,
          assignmentStudents: {
            include: {
              student: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
    } else if (user.role === 'STUDENT') {
      // Students see assignments from their enrolled teachers
      const enrollment = await db.studentEnrollment.findFirst({
        where: { studentId: user.userId },
      });

      if (!enrollment) {
        return NextResponse.json({ assignments: [] });
      }

      assignments = await db.assignment.findMany({
        where: {
          createdBy: enrollment.teacherId,
          isPublished: true,
        },
        include: {
          lesson: true,
          submissions: {
            where: { studentId: user.userId },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
    } else {
      // Admins see all assignments
      const where: any = {};

      if (lessonId) {
        where.lessonId = lessonId;
      }

      assignments = await db.assignment.findMany({
        where,
        include: {
          lesson: true,
          submissions: true,
          assignmentStudents: {
            include: {
              student: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
    }

    return NextResponse.json({ assignments });
  } catch (error) {
    console.error('Fetch assignments error:', error);
    return NextResponse.json({ error: 'Failed to fetch assignments' }, { status: 500 });
  }
}
