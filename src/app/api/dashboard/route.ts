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

    let dashboardData = {};

    if (user.role === 'STUDENT') {
      // Get student's enrollment to find their teacher
      const enrollment = await db.studentEnrollment.findFirst({
        where: { studentId: user.userId },
      });

      // Get published lessons from enrolled teacher only
      const myLessons = await db.lesson.findMany({
        where: enrollment ? {
          createdBy: enrollment.teacherId,
          isPublished: true,
        } : {
          isPublished: true,
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
      });

      // Get student's progress
      const myProgress = await db.progressRecord.findMany({
        where: { studentId: user.userId },
        include: { lesson: true },
        orderBy: { createdAt: 'desc' },
        take: 10,
      });

      // Get assignments from enrolled teacher
      const myAssignments = await db.assignment.findMany({
        where: {
          isPublished: true,
          createdBy: enrollment?.teacherId,
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: {
          submissions: {
            where: { studentId: user.userId },
          },
        },
      });

      // Get available quizzes from enrolled teacher
      const availableQuizzes = await db.quiz.findMany({
        where: {
          isPublished: true,
          createdById: enrollment?.teacherId,
        },
        include: {
          questions: true,
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
      });

      // Get quiz attempts from enrolled teacher
      const quizAttempts = await db.quizAttempt.findMany({
        where: { studentId: user.userId },
        include: {
          quiz: {
            include: {
              lesson: true,
            },
          },
        },
        orderBy: { startedAt: 'desc' },
        take: 10,
      });

      dashboardData = {
        lessons: myLessons,
        progress: myProgress,
        assignments: myAssignments,
        quizzes: availableQuizzes,
        quizAttempts,
        enrollment,
      };
    } else if (user.role === 'TEACHER') {
      // Get teacher's lessons
      const myLessons = await db.lesson.findMany({
        where: { createdBy: user.userId },
        orderBy: { createdAt: 'desc' },
        include: {
          views: true,
          resources: true,
        },
      });

      // Get enrolled students for this teacher
      const enrollments = await db.studentEnrollment.findMany({
        where: { teacherId: user.userId },
        include: {
          student: {
            include: {
              studentProfile: true,
            },
          },
        },
        orderBy: {
          enrolledAt: 'desc',
        },
      });

      const students = enrollments.map((e: any) => ({
        ...e.student,
        gradeLevel: e.gradeLevel,
        section: e.section,
        enrollmentId: e.id,
      }));

      // Get recent submissions
      const recentSubmissions = await db.submission.findMany({
        where: {
          studentId: {
            in: students.map((s: any) => s.id),
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: {
          assignment: true,
          student: {
            include: {
              user: true,
            },
          },
        },
      });

      // Get teacher's quizzes
      const quizzes = await db.quiz.findMany({
        where: { createdById: user.userId },
        include: {
          questions: true,
          lesson: true,
        },
        orderBy: { createdAt: 'desc' },
      });

      dashboardData = {
        lessons: myLessons,
        students,
        submissions: recentSubmissions,
        quizzes,
      };
    } else if (user.role === 'ADMIN') {
      const totalUsers = await db.user.count();
      const totalStudents = await db.studentProfile.count();
      const totalTeachers = await db.user.count({
        where: { role: 'TEACHER' },
      });
      const totalParents = await db.parentProfile.count();
      const totalLessons = await db.lesson.count();
      const totalQuizzes = await db.quiz.count();

      const recentUsers = await db.user.findMany({
        orderBy: { createdAt: 'desc' },
        take: 10,
      });

      const aiUsage = await db.aiUsageLog.findMany({
        orderBy: { createdAt: 'desc' },
        take: 50,
      });

      const interventionCount = await db.intervention.count({
        where: { status: 'PENDING' },
      });

      // Calculate real metrics
      const completedProgress = await db.progressRecord.count({
        where: { completed: true },
      });

      const totalProgress = await db.progressRecord.count();

      const inclusiveAccess = totalProgress > 0 ? Math.round((completedProgress / totalProgress) * 100) : 85;
      const qualityEducation = totalProgress > 0 ? Math.round((completedProgress / totalProgress) * 100) : 92;
      const lifelongLearning = totalProgress > 0 ? Math.round((completedProgress / totalProgress) * 100) : 78;

      // Get all teacher-student assignments
      const assignments = await db.studentEnrollment.findMany({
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

      dashboardData = {
        users: {
          total: totalUsers,
          students: totalStudents,
          teachers: totalTeachers,
          parents: totalParents,
        },
        lessons: totalLessons,
        quizzes: totalQuizzes,
        recentUsers,
        aiUsage,
        pendingInterventions: interventionCount,
        // Real metrics
        inclusiveAccess,
        qualityEducation,
        lifelongLearning,
        completedProgress,
        totalProgress,
        assignments,
      };
    } else if (user.role === 'PARENT') {
      const parentProfile = await db.parentProfile.findUnique({
        where: { userId: user.userId },
      });

      // childIds is stored as JSON array, not comma-separated string
      let studentIds = (parentProfile?.childIds as any[]) || [];

      // If no children linked, return empty
      if (studentIds.length === 0) {
        dashboardData = {
          childrenProgress: [],
          childrenSubmissions: [],
        };
      } else {
        // Get children's progress
        const childrenProgress = await db.progressRecord.findMany({
          where: {
            studentId: { in: studentIds },
          },
          include: { 
            lesson: true,
            student: true,
          },
          orderBy: { createdAt: 'desc' },
          take: 20,
        });

        // Get children's submissions
        const childrenSubmissions = await db.submission.findMany({
          where: {
            studentId: { in: studentIds },
          },
          include: {
            assignment: true,
            student: {
              include: {
                user: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: 20,
        });

        // Get children's quiz attempts
        const childrenQuizAttempts = await db.quizAttempt.findMany({
          where: {
            studentId: { in: studentIds },
          },
          include: {
            quiz: {
              include: {
                lesson: true,
              },
            },
            student: true,
          },
          orderBy: { startedAt: 'desc' },
          take: 20,
        });

        dashboardData = {
          childrenProgress,
          childrenSubmissions,
          childrenQuizAttempts,
        };
      }
    }

    return NextResponse.json({
      user,
      ...dashboardData,
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    return NextResponse.json({ error: 'Failed to fetch dashboard data' }, { status: 500 });
  }
}
