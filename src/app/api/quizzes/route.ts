import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken } from '@/lib/auth/jwt';

// Create a new quiz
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
    const { title, description, instructions, lessonId, quizType, maxScore, timeLimit, deadline, questions, randomizeOrder, subject, gradeLevel } = body;

    if (!title) {
      return NextResponse.json({ error: 'Missing required field: title' }, { status: 400 });
    }

    // Create quiz
    const quiz = await db.quiz.create({
      data: {
        title,
        description: description || '',
        instructions: instructions || '',
        lessonId: lessonId || null,
        quizType: quizType || 'QUIZ',
        maxScore: maxScore || 100,
        timeLimit: timeLimit || null,
        deadline: deadline ? new Date(deadline) : null,
        randomizeOrder: randomizeOrder || false,
        createdById: user.userId,
        isPublished: false,
      },
    });

    // Create questions if provided
    if (questions && Array.isArray(questions) && questions.length > 0) {
      for (const q of questions) {
        await db.quizQuestion.create({
          data: {
            quizId: quiz.id,
            question: q.question,
            type: q.type || 'multiple_choice',
            points: q.points || 1,
            order: q.order || 0,
            options: q.options || null, // Store options as JSON
            correctAnswer: q.correctAnswer || null,
          },
        });
      }
    }

    return NextResponse.json({ success: true, quiz });
  } catch (error) {
    console.error('Create quiz error:', error);
    return NextResponse.json({ error: 'Failed to create quiz', details: String(error) }, { status: 500 });
  }
}

// Get quizzes for a teacher
export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    const user = await verifyToken(token || '');

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const lessonId = searchParams.get('lessonId');

    const where: any = {};

    if (user.role === 'TEACHER') {
      where.createdById = user.userId;
    }

    if (lessonId) {
      where.lessonId = lessonId;
    }

    const quizzes = await db.quiz.findMany({
      where,
      include: {
        questions: true,
        lesson: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({ quizzes });
  } catch (error) {
    console.error('Fetch quizzes error:', error);
    return NextResponse.json({ error: 'Failed to fetch quizzes' }, { status: 500 });
  }
}
