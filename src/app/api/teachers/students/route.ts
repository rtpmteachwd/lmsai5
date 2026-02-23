import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken } from '@/lib/auth/jwt';

// Get enrolled students for a teacher
export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    const user = await verifyToken(token || '');

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (user.role !== 'TEACHER' && user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const teacherId = searchParams.get('teacherId') || user.userId;
    const subject = searchParams.get('subject');
    const gradeLevel = searchParams.get('gradeLevel');

    // Get teacher's subject and grade assignments
    const teacherAssignments = await db.teacherSubjectGrade.findMany({
      where: {
        teacherId,
        ...(subject && { subject }),
        ...(gradeLevel && { gradeLevel }),
      },
    });

    // Get enrolled students
    const enrollments = await db.studentEnrollment.findMany({
      where: {
        teacherId,
        ...(subject && teacherAssignments.length > 0 && {
          OR: teacherAssignments.map(ta => ({
            subject: ta.subject,
          })),
        }),
        ...(gradeLevel && { gradeLevel }),
      },
      include: {
        student: {
          include: {
            studentProfile: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const students = enrollments.map(enrollment => ({
      id: enrollment.id,
      studentId: enrollment.studentId,
      name: enrollment.student.name,
      email: enrollment.student.email,
      gradeLevel: enrollment.gradeLevel,
      section: enrollment.section,
      status: enrollment.status,
      enrolledAt: enrollment.enrolledAt,
      profile: enrollment.student.studentProfile,
    }));

    return NextResponse.json({ students });
  } catch (error) {
    console.error('Fetch enrolled students error:', error);
    return NextResponse.json({ error: 'Failed to fetch enrolled students' }, { status: 500 });
  }
}
