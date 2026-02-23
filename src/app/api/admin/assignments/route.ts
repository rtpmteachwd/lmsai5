import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken } from '@/lib/auth/jwt';

// Get all student-teacher assignments
export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    const user = await verifyToken(token || '');

    if (!user || (user.role !== 'ADMIN' && user.role !== 'TEACHER')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const gradeLevel = searchParams.get('gradeLevel');
    const teacherId = searchParams.get('teacherId');

    const where: any = {};

    if (user.role === 'TEACHER') {
      where.teacherId = user.userId;
    } else {
      // Admin can filter
      if (teacherId) {
        where.teacherId = teacherId;
      }
      if (gradeLevel) {
        where.gradeLevel = gradeLevel;
      }
    }

    const assignments = await db.studentEnrollment.findMany({
      where,
      include: {
        student: {
          include: {
            studentProfile: true,
          },
        },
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

    return NextResponse.json({ assignments });
  } catch (error) {
    console.error('Fetch assignments error:', error);
    return NextResponse.json({ error: 'Failed to fetch assignments' }, { status: 500 });
  }
}

// Assign teacher to student (Admin only)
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
      return NextResponse.json({ error: 'Only admins can assign teachers to students' }, { status: 403 });
    }

    const body = await request.json();
    const { studentId, teacherId, gradeLevel, section, subject } = body;

    if (!studentId || !teacherId || !gradeLevel || !section) {
      return NextResponse.json({ error: 'Missing required fields: studentId, teacherId, gradeLevel, and section are required' }, { status: 400 });
    }

    // Verify student exists
    const student = await db.user.findUnique({
      where: { id: studentId, role: 'STUDENT' },
    });

    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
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
      where: { userId: studentId },
    });

    if (!studentProfile) {
      studentProfile = await db.studentProfile.create({
        data: {
          userId: studentId,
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

    // Check if teacher has a teacher profile, create if not
    let teacherProfile = await db.teacherProfile.findUnique({
      where: { userId: teacherId },
    });

    if (!teacherProfile) {
      // Create teacher profile with subject and grade as JSON arrays
      const subjects = subject ? [subject] : [];
      const gradeLevels = [gradeLevel];

      teacherProfile = await db.teacherProfile.create({
        data: {
          userId: teacherId,
          subjects,
          gradeLevels,
        },
      });
    } else {
      // Update existing teacher profile with new subject/grade
      const currentSubjects = (teacherProfile.subjects as any[]) || [];
      const currentGradeLevels = (teacherProfile.gradeLevels as any[]) || [];

      const subjects = subject ? [...new Set([...currentSubjects, subject])] : currentSubjects;
      const gradeLevels = [...new Set([...currentGradeLevels, gradeLevel])];

      teacherProfile = await db.teacherProfile.update({
        where: { id: teacherProfile.id },
        data: {
          subjects,
          gradeLevels,
        },
      });
    }

    // Add or update teacher subject/grade assignment
    const existingSubjectGrade = await db.teacherSubjectGrade.findFirst({
      where: {
        teacherId,
        subject: subject || 'General',
        gradeLevel,
      },
    });

    if (!existingSubjectGrade) {
      await db.teacherSubjectGrade.create({
        data: {
          teacherId,
          subject: subject || 'General',
          gradeLevel,
          isPrimary: true,
        },
      });
    }

    // Check if assignment already exists
    const existingAssignment = await db.studentEnrollment.findFirst({
      where: {
        studentId,
        teacherId,
      },
    });

    let assignment;

    if (existingAssignment) {
      // Update existing assignment
      assignment = await db.studentEnrollment.update({
        where: { id: existingAssignment.id },
        data: {
          section,
          gradeLevel,
          status: 'approved',
          updatedAt: new Date(),
        },
      });
    } else {
      // Create new assignment
      assignment = await db.studentEnrollment.create({
        data: {
          studentId,
          teacherId,
          section,
          gradeLevel,
          status: 'approved',
        },
      });
    }

    return NextResponse.json({
      success: true,
      assignment,
      message: 'Teacher assigned to student successfully',
    });
  } catch (error) {
    console.error('Assign teacher error:', error);
    return NextResponse.json({ error: 'Failed to assign teacher to student', details: String(error) }, { status: 500 });
  }
}
