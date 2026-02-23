import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken } from '@/lib/auth/jwt';

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    const user = await verifyToken(token || '');

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const subject = searchParams.get('subject');
    const gradeLevel = searchParams.get('gradeLevel');

    // Get teachers with their subject/grade assignments
    const teachers = await db.user.findMany({
      where: {
        role: 'TEACHER',
        isVerified: true,
        teacherProfile: {
          isNot: null,
        },
      },
      include: {
        teacherProfile: true,
        teachingAssignments: true,
        _count: {
          select: {
            enrollmentsAsTeacher: true,
          },
        },
      },
      orderBy: {
        name: 'asc',
      },
    });

    // Process teachers to include their subjects and grade levels
    const teachersWithInfo = teachers.map((teacher: any) => {
      const subjects = teacher.teachingAssignments.map((ta: any) => ta.subject).filter(Boolean);
      const gradeLevels = teacher.teachingAssignments.map((ta: any) => ta.gradeLevel).filter(Boolean);

      return {
        id: teacher.id,
        name: teacher.name,
        email: teacher.email,
        subjects: [...new Set(subjects)], // Remove duplicates
        gradeLevels: [...new Set(gradeLevels)], // Remove duplicates
        enrolledCount: teacher._count?.enrollmentsAsTeacher || 0,
        teachingAssignments: teacher.teachingAssignments,
      };
    });

    // Filter by subject or grade level if provided
    let filteredTeachers = teachersWithInfo;
    if (subject) {
      filteredTeachers = filteredTeachers.filter((t: any) =>
        t.teachingAssignments.some((ta: any) => ta.subject === subject)
      );
    }
    if (gradeLevel) {
      filteredTeachers = filteredTeachers.filter((t: any) =>
        t.teachingAssignments.some((ta: any) => ta.gradeLevel === gradeLevel)
      );
    }

    return NextResponse.json({ teachers: filteredTeachers });
  } catch (error) {
    console.error('Fetch teachers error:', error);
    return NextResponse.json({ error: 'Failed to fetch teachers' }, { status: 500 });
  }
}
