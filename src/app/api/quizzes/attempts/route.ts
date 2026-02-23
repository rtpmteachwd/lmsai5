import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken } from '@/lib/auth/jwt';

// Start a quiz attempt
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
    const { quizId } = body;

    if (!quizId) {
      return NextResponse.json({ error: 'Quiz ID is required' }, { status: 400 });
    }

    // Get the quiz to check if it exists and is published
    const quiz = await db.quiz.findUnique({
      where: { id: quizId },
      include: {
        questions: {
          include: {
            options: true,
          },
          orderBy: {
            order: 'asc',
          },
        },
      },
    });

    if (!quiz) {
      return NextResponse.json({ error: 'Quiz not found' }, { status: 404 });
    }

    if (!quiz.isPublished) {
      return NextResponse.json({ error: 'Quiz is not yet published' }, { status: 400 });
    }

    // Check if deadline has passed
    if (quiz.deadline && new Date(quiz.deadline) < new Date()) {
      return NextResponse.json({ error: 'Quiz deadline has passed' }, { status: 400 });
    }

    // Check if student has already submitted this quiz
    const existingAttempts = await db.quizAttempt.findMany({
      where: {
        quizId,
        studentId: user.userId,
        status: 'SUBMITTED',
      },
    });

    if (existingAttempts.length > 0 && !quiz.allowRetake) {
      return NextResponse.json({ 
        error: 'You have already submitted this quiz and retakes are not allowed',
        attempts: existingAttempts.length 
      }, { status: 400 });
    }

    // Create a new quiz attempt
    const attempt = await db.quizAttempt.create({
      data: {
        quizId,
        studentId: user.userId,
        status: 'IN_PROGRESS',
      },
    });

    return NextResponse.json({ success: true, attempt, quiz });
  } catch (error) {
    console.error('Start quiz attempt error:', error);
    return NextResponse.json({ error: 'Failed to start quiz', details: String(error) }, { status: 500 });
  }
}

// Get quiz attempts for a student
export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    const user = await verifyToken(token || '');

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get('studentId') || user.userId;

    const attempts = await db.quizAttempt.findMany({
      where: {
        studentId,
      },
      include: {
        quiz: {
          include: {
            lesson: true,
          },
        },
      },
      orderBy: {
        startedAt: 'desc',
      },
    });

    return NextResponse.json({ attempts });
  } catch (error) {
    console.error('Fetch quiz attempts error:', error);
    return NextResponse.json({ error: 'Failed to fetch quiz attempts' }, { status: 500 });
  }
}
