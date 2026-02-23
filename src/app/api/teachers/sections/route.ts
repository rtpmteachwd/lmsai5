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
    const gradeLevel = searchParams.get('gradeLevel');

    if (!teacherId) {
      return NextResponse.json({ error: 'Teacher ID is required' }, { status: 400 });
    }

    // Get existing enrollments for this teacher and grade level
    const enrollments = await db.studentEnrollment.findMany({
      where: {
        teacherId,
        ...(gradeLevel && { gradeLevel }),
      },
      distinct: ['section'],
    });

    // Extract unique sections
    const sections = [...new Set(enrollments.map((e: any) => e.section))].filter(Boolean);

    return NextResponse.json({ sections });
  } catch (error) {
    console.error('Fetch sections error:', error);
    return NextResponse.json({ error: 'Failed to fetch sections' }, { status: 500 });
  }
}
