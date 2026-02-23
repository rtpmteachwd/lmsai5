import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken } from '@/lib/auth/jwt';

// Approve or reject a student enrollment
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
      return NextResponse.json({ error: 'Unauthorized - TEACHER or ADMIN role required' }, { status: 403 });
    }

    const body = await request.json();
    const { enrollmentId, status, reason } = body;

    if (!enrollmentId || !status) {
      return NextResponse.json({ error: 'Enrollment ID and status are required' }, { status: 400 });
    }

    if (!['approved', 'rejected'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status. Must be "approved" or "rejected"' }, { status: 400 });
    }

    // Find the enrollment
    const enrollment = await db.studentEnrollment.findUnique({
      where: { id: enrollmentId },
    });

    if (!enrollment) {
      return NextResponse.json({ error: 'Enrollment not found' }, { status: 404 });
    }

    // Verify the teacher is authorized to approve this enrollment
    if (user.role === 'TEACHER' && enrollment.teacherId !== user.userId) {
      return NextResponse.json({ error: 'Unauthorized - You can only approve your own enrollments' }, { status: 403 });
    }

    // Update enrollment status
    const updatedEnrollment = await db.studentEnrollment.update({
      where: { id: enrollmentId },
      data: {
        status,
        updatedAt: new Date(),
      },
    });

    // If rejected, delete the enrollment
    if (status === 'rejected') {
      await db.studentEnrollment.delete({
        where: { id: enrollmentId },
      });

      return NextResponse.json({ 
        success: true, 
        message: 'Enrollment rejected',
        reason: reason || 'Student was not approved for this class'
      });
    }

    return NextResponse.json({ 
      success: true, 
      enrollment: updatedEnrollment,
      message: 'Enrollment approved successfully'
    });
  } catch (error) {
    console.error('Enrollment approval error:', error);
    return NextResponse.json({ error: 'Failed to process enrollment' }, { status: 500 });
  }
}
