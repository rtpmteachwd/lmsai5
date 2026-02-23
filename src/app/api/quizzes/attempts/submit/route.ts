import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken } from '@/lib/auth/jwt';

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

    const body = await request.json();
    const { attemptId, answers, timeSpent } = body;

    if (!attemptId || !answers) {
      return NextResponse.json({ error: 'Attempt ID and answers are required' }, { status: 400 });
    }

    // Get the attempt
    const attempt = await db.quizAttempt.findUnique({
      where: { id: attemptId },
      include: {
        quiz: {
          include: {
            questions: {
              include: {
                options: true,
              },
            },
          },
        },
      },
    });

    if (!attempt) {
      return NextResponse.json({ error: 'Attempt not found' }, { status: 404 });
    }

    if (attempt.studentId !== user.userId) {
      return NextResponse.json({ error: 'You can only submit your own attempts' }, { status: 403 });
    }

    if (attempt.status !== 'IN_PROGRESS') {
      return NextResponse.json({ error: 'This attempt has already been submitted' }, { status: 400 });
    }

    // Calculate score
    let score = 0;
    for (const question of attempt.quiz.questions) {
      const studentAnswer = answers[question.id];
      const correctOption = question.options.find((opt: any) => opt.isCorrect);
      
      if (studentAnswer && correctOption && studentAnswer === correctOption.id) {
        score += question.points;
      }
    }

    // Update attempt
    const updatedAttempt = await db.quizAttempt.update({
      where: { id: attemptId },
      data: {
        status: 'SUBMITTED',
        score,
        answers: JSON.stringify(answers),
        timeSpent: timeSpent || 0,
        completedAt: new Date(),
      },
    });

    return NextResponse.json({ success: true, attempt: updatedAttempt, score });
  } catch (error) {
    console.error('Submit quiz attempt error:', error);
    return NextResponse.json({ error: 'Failed to submit quiz attempt', details: String(error) }, { status: 500 });
  }
}
