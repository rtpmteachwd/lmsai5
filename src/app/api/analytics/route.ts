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

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const analytics = await db.performanceAnalytics.findMany({
      where: {
        studentId: user.userId,
      },
      orderBy: {
        date: 'desc',
      },
      take: 30,
    });

    const progressRecords = await db.progressRecord.findMany({
      where: {
        studentId: user.userId,
      },
      include: {
        lesson: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 20,
    });

    const lessonViews = await db.lessonView.findMany({
      where: {
        userId: user.userId,
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 50,
    });

    const totalLessonsCompleted = await db.progressRecord.count({
      where: {
        studentId: user.userId,
        completed: true,
      },
    });

    const totalTimeSpent = await db.lessonView.aggregate({
      where: {
        userId: user.userId,
      },
      _sum: {
        viewTime: true,
      },
    });

    return NextResponse.json({
      analytics: analytics || [],
      progressRecords: progressRecords || [],
      lessonViews: lessonViews || [],
      summary: {
        totalLessonsCompleted,
        totalViewTime: totalTimeSpent._sum?.viewTime || 0,
        averageScore: analytics?.[0]?.averageScore || 0,
        engagementRate: analytics?.[0]?.engagementRate || 0,
      },
    });
  } catch (error) {
    console.error('Fetch analytics error:', error);
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 });
  }
}
