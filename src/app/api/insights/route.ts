import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken } from '@/lib/auth/jwt';
import ZAI from 'z-ai-web-dev-sdk';

let zaiInstance: any = null;

async function getZAIInstance() {
  if (!zaiInstance) {
    zaiInstance = await ZAI.create();
  }
  return zaiInstance;
}

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    const user = await verifyToken(token || '');

    if (!user || (user.role !== 'TEACHER' && user.role !== 'ADMIN')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const insights = await db.teacherInsight.findMany({
      where: { teacherId: user.userId },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    return NextResponse.json({ insights });
  } catch (error) {
    console.error('Fetch insights error:', error);
    return NextResponse.json({ error: 'Failed to fetch insights' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    const user = await verifyToken(token || '');

    if (!user || (user.role !== 'TEACHER' && user.role !== 'ADMIN')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { studentId, data } = body;

    if (!studentId || !data) {
      return NextResponse.json({ error: 'Student ID and data are required' }, { status: 400 });
    }

    const zai = await getZAIInstance();

    const studentProfile = await db.studentProfile.findUnique({
      where: { id: studentId },
      include: { user: true },
    });

    const progressRecords = await db.progressRecord.findMany({
      where: { studentId },
      include: { lesson: true },
      take: 20,
    });

    const analytics = await db.performanceAnalytics.findMany({
      where: { studentId },
      orderBy: { date: 'desc' },
      take: 30,
    });

    const systemPrompt = `You are an educational AI assistant analyzing student performance data.
Generate specific, actionable insights for teachers.
Consider:
- Recent performance trends
- Learning patterns
- Areas of strength and difficulty
- Recommended interventions or support strategies
- Specific suggestions for improvement

Return insights in JSON format with:
- type: "Performance" | "Engagement" | "Intervention"
- title: Brief summary
- description: Detailed analysis
- recommendation: Specific actionable advice
- metrics: Key data points`;

    const dataSummary = JSON.stringify({
      student: studentProfile,
      progressRecords: progressRecords.map(p => ({
        lesson: p.lesson?.title,
        score: p.score,
        completed: p.completed,
        timeSpent: p.timeSpent,
      })),
      analytics: analytics.map(a => ({
        date: a.date,
        averageScore: a.averageScore,
        lessonsCompleted: a.lessonsCompleted,
        engagementRate: a.engagementRate,
      })),
    });

    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: 'assistant',
          content: systemPrompt,
        },
        {
          role: 'user',
          content: `Analyze this student data and generate 3-5 specific insights:\n\n${dataSummary}`,
        },
      ],
      thinking: { type: 'disabled' },
    });

    let insightsText = completion.choices[0]?.message?.content || '';

    let insights = [];
    try {
      const jsonMatch = insightsText.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        insights = JSON.parse(jsonMatch[0]);
      }
    } catch (e) {
      insights = [
        {
          type: 'Performance',
          title: 'Performance Review',
          description: 'Review student performance data for patterns',
          recommendation: 'Provide additional support in areas showing difficulty',
          metrics: { studentId },
          aiGenerated: true,
        },
      ];
    }

    const createdInsights = await db.teacherInsight.createMany({
      data: insights.map((insight: any) => ({
        teacherId: user.userId,
        studentId,
        insightType: insight.type,
        title: insight.title,
        content: insight.description,
        recommendation: insight.recommendation,
        aiGenerated: true,
      })),
    });

    return NextResponse.json({
      success: true,
      insights: createdInsights,
    });
  } catch (error) {
    console.error('Generate insights error:', error);
    return NextResponse.json({ error: 'Failed to generate insights' }, { status: 500 });
  }
}
