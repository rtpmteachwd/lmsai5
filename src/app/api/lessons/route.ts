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
    const teacherId = searchParams.get('teacherId');

    let lessons;

    // If user is student, only show lessons from their assigned teacher
    if (user.role === 'STUDENT') {
      // Get student's enrollment to find their teacher
      const enrollment = await db.studentEnrollment.findFirst({
        where: { studentId: user.userId },
      });

      if (!enrollment) {
        // No teacher assigned, return empty lessons
        return NextResponse.json({ lessons: [] });
      }

      lessons = await db.lesson.findMany({
        where: {
          createdBy: enrollment.teacherId,
          isPublished: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
        include: {
          resources: true,
        },
      });
    } else if (user.role === 'TEACHER') {
      // Teachers see only their own lessons
      lessons = await db.lesson.findMany({
        where: {
          createdBy: user.userId,
        },
        orderBy: {
          createdAt: 'desc',
        },
        include: {
          resources: true,
        },
      });
    } else if (user.role === 'ADMIN') {
      // Admins see all lessons, or filter by specific teacher
      const where: any = {};

      if (teacherId) {
        where.createdBy = teacherId;
      }

      lessons = await db.lesson.findMany({
        where,
        orderBy: {
          createdAt: 'desc',
        },
        include: {
          resources: true,
        },
      });
    } else {
      // Parents see lessons from their children's teachers
      lessons = await db.lesson.findMany({
        where: {
          isPublished: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
        include: {
          resources: true,
        },
      });
    }

    return NextResponse.json({ lessons });
  } catch (error) {
    console.error('Fetch lessons error:', error);
    return NextResponse.json({ error: 'Failed to fetch lessons' }, { status: 500 });
  }
}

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

    const contentType = request.headers.get('content-type') || '';

    // Handle multipart/form-data for file uploads
    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      const title = formData.get('title') as string;
      const description = formData.get('description') as string;
      const content = formData.get('content') as string;
      const subject = formData.get('subject') as string;
      const gradeLevel = formData.get('gradeLevel') as string;
      const resourceFile = formData.get('resource') as File | null;

      if (!title || !subject || !gradeLevel) {
        return NextResponse.json({ error: 'Missing required fields: title, subject, and gradeLevel are required' }, { status: 400 });
      }

      // Create lesson
      const lesson = await db.lesson.create({
        data: {
          title,
          description: description || '',
          content: content || '',
          subject,
          gradeLevel,
          contentType: 'LESSON',
          difficulty: 'BEGINNER',
          createdBy: user.userId,
          isPublished: false,
        },
      });

      // If resource file is provided, create a resource linked to lesson
      if (resourceFile && resourceFile.size > 0) {
        const bytes = await resourceFile.arrayBuffer();
        const buffer = Buffer.from(bytes);
        const fileName = `${Date.now()}-${resourceFile.name}`;
        const filePath = `/uploads/resources/${fileName}`;

        // For now, we'll store the file info as metadata
        // In production, you'd upload to cloud storage (S3, Cloudinary, etc.)
        const resource = await db.resource.create({
          data: {
            lessonId: lesson.id,
            title: resourceFile.name,
            type: resourceFile.type,
            url: filePath,
            size: resourceFile.size,
          },
        });
      }

      return NextResponse.json({ lesson, success: true });
    } else {
      // Handle JSON request (no file upload)
      const body = await request.json();
      const { title, description, content, subject, gradeLevel, contentType } = body;

      if (!title || !subject || !gradeLevel) {
        return NextResponse.json({ error: 'Missing required fields: title, subject, and gradeLevel are required' }, { status: 400 });
      }

      const lesson = await db.lesson.create({
        data: {
          title,
          description,
          content,
          subject,
          gradeLevel,
          contentType: contentType || 'LESSON',
          difficulty: 'BEGINNER',
          createdBy: user.userId,
          isPublished: false,
        },
      });

      return NextResponse.json({ lesson, success: true });
    }
  } catch (error) {
    console.error('Create lesson error:', error);
    return NextResponse.json({ error: 'Failed to create lesson', details: String(error) }, { status: 500 });
  }
}
