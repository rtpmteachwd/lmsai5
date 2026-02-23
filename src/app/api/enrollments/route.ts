import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken } from '@/lib/auth/jwt';

// Student enrolls in a teacher's class/section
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

    if (user.role !== 'STUDENT') {
      return NextResponse.json({ error: 'Only students can enroll in classes' }, { status: 403 });
    }

    const body = await request.json();
    const { teacherId, section, gradeLevel } = body;

    if (!teacherId || !section || !gradeLevel) {
      return NextResponse.json({ error: 'Teacher ID, section, and grade level are required' }, { status: 400 });
    }

    // Verify teacher exists
    const teacher = await db.user.findUnique({
      where: { id: teacherId, role: 'TEACHER' },
    });

    if (!teacher) {
      return NextResponse.json({ error: 'Teacher not found' }, { status: 404 });
    }

    // Check if student has a student profile, create if not
    let studentProfile = await db.studentProfile.findUnique({
      where: { userId: user.userId },
    });

    if (!studentProfile) {
      studentProfile = await db.studentProfile.create({
        data: {
          userId: user.userId,
          gradeLevel,
          section,
        },
      });
    } else {
      // Update existing student profile
      studentProfile = await db.studentProfile.update({
        where: { id: studentProfile.id },
        data: {
          gradeLevel,
          section,
        },
      });
    }

    // Check if student is already enrolled with this teacher
    const existingEnrollment = await db.studentEnrollment.findFirst({
      where: {
        studentId: user.userId,
        teacherId,
      },
    });

    if (existingEnrollment) {
      // Update existing enrollment
      const enrollment = await db.studentEnrollment.update({
        where: { id: existingEnrollment.id },
        data: {
          section,
          gradeLevel,
          updatedAt: new Date(),
        },
      });

      return NextResponse.json({ success: true, enrollment, message: 'Enrollment updated successfully' });
    }

    // Create new enrollment
    const enrollment = await db.studentEnrollment.create({
      data: {
        studentId: user.userId,
        teacherId,
        section,
        gradeLevel,
      },
    });

    return NextResponse.json({ success: true, enrollment, message: 'Enrolled successfully' });
  } catch (error) {
    console.error('Enrollment error:', error);
    return NextResponse.json({ error: 'Failed to enroll', details: String(error) }, { status: 500 });
  }
}

// Unified GET handler for both student enrollment view and teacher enrollment view
export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    const user = await verifyToken(token || '');

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const viewAs = searchParams.get('viewAs'); // 'student' or 'teacher'

    // Student view: Get student's current enrollment
    if (user.role === 'STUDENT' || viewAs === 'student') {
      const enrollment = await db.studentEnrollment.findFirst({
        where: { studentId: user.userId },
        include: {
          teacher: {
            include: {
              teacherProfile: true,
            },
          },
        },
        orderBy: {
          enrolledAt: 'desc',
        },
      });

      const studentProfile = await db.studentProfile.findUnique({
        where: { userId: user.userId },
      });

      return NextResponse.json({
        enrollment: enrollment ? {
          teacherId: enrollment.teacherId,
          teacherName: enrollment.teacher?.name,
          teacherEmail: enrollment.teacher?.email,
          subjects: enrollment.teacher?.teacherProfile?.subjects,
          gradeLevel: enrollment.gradeLevel,
          section: enrollment.section,
          enrolledAt: enrollment.enrolledAt,
        } : null,
        studentProfile,
      });
    }

    // Teacher/Admin view: Get students enrolled with a teacher
    if (user.role === 'TEACHER' || user.role === 'ADMIN') {
      const gradeLevel = searchParams.get('gradeLevel');
      const section = searchParams.get('section');

      const where: any = {};

      if (user.role === 'TEACHER') {
        where.teacherId = user.userId;
      }

      if (gradeLevel) {
        where.gradeLevel = gradeLevel;
      }

      if (section) {
        where.section = section;
      }

      const enrollments = await db.studentEnrollment.findMany({
        where,
        include: {
          student: {
            select: {
              id: true,
              name: true,
              email: true,
              studentProfile: {
                select: {
                  gradeLevel: true,
                  section: true,
                  lrn: true,
                  disabilityType: true,
                },
              },
            },
          },
        },
        orderBy: {
          enrolledAt: 'desc',
        },
      });

      return NextResponse.json({ enrollments });
    }

    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  } catch (error) {
    console.error('Fetch enrollment(s) error:', error);
    return NextResponse.json({ error: 'Failed to fetch enrollment(s)' }, { status: 500 });
  }
}
