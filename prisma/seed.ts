import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function hashPassword(password: string): Promise<string> {
  return await bcrypt.hash(password, 10);
}

async function seed() {
  console.log('🌱 Starting database seed...');

  // Test Prisma client
  console.log('Available models:', Object.keys(prisma).filter(k => k !== '_' && k !== '$' && typeof (prisma as any)[k] === 'object'));

  // Clear existing data
  console.log('Clearing cachedContent...');
  await prisma.cachedContent?.deleteMany?.();
  console.log('Cleared cachedContent');

  console.log('Clearing message...');
  await prisma.message?.deleteMany?.();
  console.log('Cleared message');

  console.log('Clearing feedback...');
  await prisma.feedback?.deleteMany?.();
  console.log('Cleared feedback');

  console.log('Clearing aiUsageLog...');
  await prisma.aiUsageLog?.deleteMany?.();
  console.log('Cleared aiUsageLog');

  console.log('Clearing teacherInsight...');
  await prisma.teacherInsight?.deleteMany?.();
  console.log('Cleared teacherInsight');

  console.log('Clearing intervention...');
  await prisma.intervention?.deleteMany?.();
  console.log('Cleared intervention');

  console.log('Clearing performanceAnalytics...');
  await prisma.performanceAnalytics?.deleteMany?.();
  console.log('Cleared performanceAnalytics');

  console.log('Clearing progressRecord...');
  await prisma.progressRecord?.deleteMany?.();
  console.log('Cleared progressRecord');

  console.log('Clearing lessonView...');
  await prisma.lessonView?.deleteMany?.();
  console.log('Cleared lessonView');

  console.log('Clearing submission...');
  await prisma.submission?.deleteMany?.();
  console.log('Cleared submission');

  console.log('Clearing resource...');
  await prisma.resource?.deleteMany?.();
  console.log('Cleared resource');

  console.log('Clearing lessonSection...');
  await prisma.lessonSection?.deleteMany?.();
  console.log('Cleared lessonSection');

  console.log('Clearing lesson...');
  await prisma.lesson?.deleteMany?.();
  console.log('Cleared lesson');

  console.log('Clearing parentProfile...');
  await prisma.parentProfile?.deleteMany?.();
  console.log('Cleared parentProfile');

  console.log('Clearing studentProfile...');
  await prisma.studentProfile?.deleteMany?.();
  console.log('Cleared studentProfile');

  console.log('Clearing teacherProfile...');
  await prisma.teacherProfile?.deleteMany?.();
  console.log('Cleared teacherProfile');

  console.log('Clearing user...');
  await prisma.user?.deleteMany?.();
  console.log('Cleared user');

  console.log('🧹 Cleared existing data');

  // Create Users
  const hashedPassword = await hashPassword('password123');

  // Admin (Admin doesn't have a profile in the schema)
  const admin = await prisma.user.create({
    data: {
      email: 'admin@school.edu',
      password: hashedPassword,
      name: 'Admin User',
      role: 'ADMIN',
    },
  });

  // Teachers
  const teacher1 = await prisma.user.create({
    data: {
      email: 'teacher1@school.edu',
      password: hashedPassword,
      name: 'Maria Santos',
      role: 'TEACHER',
      teacherProfile: {
        create: {
          department: 'Special Education',
          subject: 'Mathematics',
          gradeLevel: '5-6',
        },
      },
    },
  });

  const teacher2 = await prisma.user.create({
    data: {
      email: 'teacher2@school.edu',
      password: hashedPassword,
      name: 'Juan Dela Cruz',
      role: 'TEACHER',
      teacherProfile: {
        create: {
          department: 'Language Arts',
          subject: 'English',
          gradeLevel: '5-6',
        },
      },
    },
  });

  // Students
  const student1 = await prisma.user.create({
    data: {
      email: 'student1@school.edu',
      password: hashedPassword,
      name: 'Liam Garcia',
      role: 'STUDENT',
      studentProfile: {
        create: {
          gradeLevel: '5',
          section: 'A',
          disabilityType: 'Visual Impairment',
          learningStyle: 'Visual',
          lrn: '2025-00001',
        },
      },
    },
  });

  const student2 = await prisma.user.create({
    data: {
      email: 'student2@school.edu',
      password: hashedPassword,
      name: 'Sofia Reyes',
      role: 'STUDENT',
      studentProfile: {
        create: {
          gradeLevel: '5',
          section: 'A',
          disabilityType: 'Hearing Impairment',
          learningStyle: 'Visual',
          lrn: '2025-00002',
        },
      },
    },
  });

  const student3 = await prisma.user.create({
    data: {
      email: 'student3@school.edu',
      password: hashedPassword,
      name: 'Miguel Mendoza',
      role: 'STUDENT',
      studentProfile: {
        create: {
          gradeLevel: '6',
          section: 'B',
          disabilityType: 'Autism',
          learningStyle: 'Kinesthetic',
          lrn: '2025-00003',
        },
      },
    },
  });

  const student4 = await prisma.user.create({
    data: {
      email: 'student4@school.edu',
      password: hashedPassword,
      name: 'Isabella Santos',
      role: 'STUDENT',
      studentProfile: {
        create: {
          gradeLevel: '6',
          section: 'B',
          disabilityType: 'Dyslexia',
          learningStyle: 'Visual',
          lrn: '2025-00004',
        },
      },
    },
  });

  const student5 = await prisma.user.create({
    data: {
      email: 'student5@school.edu',
      password: hashedPassword,
      name: 'Gabriel Dela Cruz',
      role: 'STUDENT',
      studentProfile: {
        create: {
          gradeLevel: '5',
          section: 'A',
          disabilityType: 'Physical Disability',
          learningStyle: 'Auditory',
          lrn: '2025-00005',
        },
      },
    },
  });

  // Parents
  const parent1 = await prisma.user.create({
    data: {
      email: 'parent1@school.edu',
      password: hashedPassword,
      name: 'Ana Reyes',
      role: 'PARENT',
      parentProfile: {
        create: {
          studentIds: `${student1.id},${student2.id},${student5.id}`,
          contactNumber: '09171234567',
        },
      },
    },
  });

  const parent2 = await prisma.user.create({
    data: {
      email: 'parent2@school.edu',
      password: hashedPassword,
      name: 'Carlos Mendoza',
      role: 'PARENT',
      parentProfile: {
        create: {
          studentIds: `${student3.id},${student4.id}`,
          contactNumber: '09187654321',
        },
      },
    },
  });

  console.log('✅ Created users');

  // Create Lessons
  const lessons = await Promise.all([
    prisma.lesson.create({
      data: {
        title: 'Introduction to Fractions',
        description: 'Learn the basics of fractions through visual aids and interactive examples.',
        content: 'Fractions represent parts of a whole. The top number is called the numerator, and the bottom number is called the denominator. For example, 1/2 means one part out of two equal parts.',
        subject: 'Mathematics',
        gradeLevel: '5',
        isPublished: true,
        createdBy: teacher1.id,
        contentType: 'LESSON',
      },
    }),
    prisma.lesson.create({
      data: {
        title: 'Reading Comprehension: Story Elements',
        description: 'Understand the key elements of a story including characters, setting, and plot.',
        content: 'Stories have important elements: Characters (who is in the story), Setting (where and when the story takes place), Plot (what happens in the story), Theme (the main message), and Point of View (who is telling the story).',
        subject: 'English',
        gradeLevel: '5',
        isPublished: true,
        createdBy: teacher2.id,
        contentType: 'LESSON',
      },
    }),
    prisma.lesson.create({
      data: {
        title: 'Multiplication with Arrays',
        description: 'Learn multiplication using visual arrays to understand the concept.',
        content: 'Arrays help us understand multiplication. 3 × 4 means 3 rows of 4 objects each, totaling 12 objects. This visual method makes multiplication easier to understand.',
        subject: 'Mathematics',
        gradeLevel: '5',
        isPublished: true,
        createdBy: teacher1.id,
        contentType: 'LESSON',
      },
    }),
    prisma.lesson.create({
      data: {
        title: 'Creative Writing: Personal Narratives',
        description: 'Write about your personal experiences and memories.',
        content: 'A personal narrative is a story about something that happened to you. Good personal narratives include: a clear beginning, middle, and end; sensory details; and your feelings and thoughts.',
        subject: 'English',
        gradeLevel: '6',
        isPublished: true,
        createdBy: teacher2.id,
        contentType: 'LESSON',
      },
    }),
    prisma.lesson.create({
      data: {
        title: 'Understanding Decimals',
        description: 'Introduction to decimal numbers and their relationship to fractions.',
        content: 'Decimals are another way to write fractions. The decimal point separates whole numbers from fractions. 0.5 is the same as 1/2, and 0.25 is the same as 1/4.',
        subject: 'Mathematics',
        gradeLevel: '6',
        isPublished: true,
        createdBy: teacher1.id,
        contentType: 'LESSON',
      },
    }),
    prisma.lesson.create({
      data: {
        title: 'Poetry Analysis',
        description: 'Learn to analyze and appreciate different types of poems.',
        content: 'Poems use rhythm, rhyme, and imagery to express ideas and emotions. When analyzing poetry, look for: the theme (main idea), the mood (feeling), literary devices, and the poet\'s message.',
        subject: 'English',
        gradeLevel: '6',
        isPublished: true,
        createdBy: teacher2.id,
        contentType: 'LESSON',
      },
    }),
    prisma.lesson.create({
      data: {
        title: 'Addition with Regrouping',
        description: 'Master addition problems that require regrouping.',
        content: 'When the sum of a column is more than 9, we regroup (carry) to the next place value. For example, when adding 17 + 15: 7 + 5 = 12, write 2 and carry 1 to the tens place.',
        subject: 'Mathematics',
        gradeLevel: '5',
        isPublished: true,
        createdBy: teacher1.id,
        contentType: 'LESSON',
      },
    }),
    prisma.lesson.create({
      data: {
        title: 'Grammar: Subject-Verb Agreement',
        description: 'Learn how to make subjects and verbs agree in sentences.',
        content: 'A singular subject needs a singular verb. A plural subject needs a plural verb. Examples: "The dog runs" (singular) and "The dogs run" (plural). Watch out for tricky words like "everyone" which are singular.',
        subject: 'English',
        gradeLevel: '5',
        isPublished: true,
        createdBy: teacher2.id,
        contentType: 'LESSON',
      },
    }),
  ]);

  console.log('✅ Created lessons');

  // Create Assignments
  const assignments = await Promise.all([
    prisma.assignment.create({
      data: {
        title: 'Fraction Practice Worksheet',
        description: 'Complete the worksheet on identifying and comparing fractions.',
        maxScore: 100,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        lessonId: lessons[0].id,
      },
    }),
    prisma.assignment.create({
      data: {
        title: 'Story Elements Quiz',
        description: 'Test your knowledge of story elements.',
        maxScore: 50,
        dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        lessonId: lessons[1].id,
      },
    }),
    prisma.assignment.create({
      data: {
        title: 'Multiplication Problems',
        description: 'Solve 20 multiplication problems using arrays.',
        maxScore: 100,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        lessonId: lessons[2].id,
      },
    }),
    prisma.assignment.create({
      data: {
        title: 'Personal Narrative Draft',
        description: 'Write a draft of your personal narrative (minimum 300 words).',
        maxScore: 100,
        dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
        lessonId: lessons[3].id,
      },
    }),
    prisma.assignment.create({
      data: {
        title: 'Decimal Operations',
        description: 'Practice adding and subtracting decimals.',
        maxScore: 80,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        lessonId: lessons[4].id,
      },
    }),
    prisma.assignment.create({
      data: {
        title: 'Poetry Analysis Essay',
        description: 'Write an analysis of a poem of your choice.',
        maxScore: 100,
        dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
        lessonId: lessons[5].id,
      },
    }),
  ]);

  console.log('✅ Created assignments');

  // Create Progress records
  const progressData = [
    { studentId: student1.id, lessonId: lessons[0].id, completed: true, score: 92, timeSpent: 1800 },
    { studentId: student1.id, lessonId: lessons[1].id, completed: true, score: 88, timeSpent: 2100 },
    { studentId: student1.id, lessonId: lessons[2].id, completed: true, score: 95, timeSpent: 1950 },
    { studentId: student1.id, lessonId: lessons[3].id, completed: false, timeSpent: 900 },
    { studentId: student2.id, lessonId: lessons[0].id, completed: true, score: 85, timeSpent: 2000 },
    { studentId: student2.id, lessonId: lessons[1].id, completed: true, score: 90, timeSpent: 1900 },
    { studentId: student2.id, lessonId: lessons[2].id, completed: true, score: 82, timeSpent: 2200 },
    { studentId: student2.id, lessonId: lessons[3].id, completed: true, score: 87, timeSpent: 2050 },
    { studentId: student3.id, lessonId: lessons[0].id, completed: true, score: 78, timeSpent: 2400 },
    { studentId: student3.id, lessonId: lessons[1].id, completed: false, timeSpent: 1200 },
    { studentId: student3.id, lessonId: lessons[2].id, completed: true, score: 80, timeSpent: 2300 },
    { studentId: student4.id, lessonId: lessons[0].id, completed: true, score: 89, timeSpent: 1850 },
    { studentId: student4.id, lessonId: lessons[1].id, completed: true, score: 91, timeSpent: 1750 },
    { studentId: student4.id, lessonId: lessons[2].id, completed: true, score: 94, timeSpent: 1900 },
    { studentId: student5.id, lessonId: lessons[0].id, completed: true, score: 86, timeSpent: 2100 },
    { studentId: student5.id, lessonId: lessons[1].id, completed: true, score: 83, timeSpent: 2000 },
    { studentId: student5.id, lessonId: lessons[2].id, completed: false, timeSpent: 1500 },
  ];

  await prisma.progressRecord.createMany({ data: progressData });

  console.log('✅ Created progress records');

  // Create Submissions
  await Promise.all([
    prisma.submission.create({
      data: {
        assignmentId: assignments[0].id,
        studentId: student1.id,
        content: 'Completed all fraction problems correctly. Used visual aids.',
        score: 92,
        submittedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        feedback: 'Excellent work! Keep practicing.',
      },
    }),
    prisma.submission.create({
      data: {
        assignmentId: assignments[1].id,
        studentId: student1.id,
        content: 'Identified all story elements correctly.',
        score: 45,
        submittedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        feedback: 'Good understanding of plot and characters.',
      },
    }),
    prisma.submission.create({
      data: {
        assignmentId: assignments[2].id,
        studentId: student1.id,
        content: 'Solved all 20 problems using arrays.',
        score: 98,
        submittedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        feedback: 'Outstanding work!',
      },
    }),
    prisma.submission.create({
      data: {
        assignmentId: assignments[0].id,
        studentId: student2.id,
        content: 'Fractions worksheet completed.',
        score: 85,
        submittedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        feedback: 'Good job, practice comparing fractions.',
      },
    }),
    prisma.submission.create({
      data: {
        assignmentId: assignments[1].id,
        studentId: student2.id,
        content: 'Story elements quiz completed.',
        score: 48,
        submittedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        feedback: 'Excellent work!',
      },
    }),
    prisma.submission.create({
      data: {
        assignmentId: assignments[2].id,
        studentId: student2.id,
        content: 'Multiplication problems with arrays.',
        score: 90,
        submittedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
        feedback: 'Very good understanding.',
      },
    }),
  ]);

  console.log('✅ Created submissions');

  // Create AI Usage Logs
  await Promise.all([
    prisma.aiUsageLog.create({
      data: {
        userId: student1.id,
        featureType: 'TTS',
        duration: 1500,
        success: true,
      },
    }),
    prisma.aiUsageLog.create({
      data: {
        userId: student1.id,
        featureType: 'ASR',
        duration: 2000,
        success: true,
      },
    }),
    prisma.aiUsageLog.create({
      data: {
        userId: student2.id,
        featureType: 'TTS',
        duration: 1800,
        success: true,
      },
    }),
    prisma.aiUsageLog.create({
      data: {
        userId: student3.id,
        featureType: 'LLM',
        duration: 2200,
        success: true,
      },
    }),
    prisma.aiUsageLog.create({
      data: {
        userId: student4.id,
        featureType: 'VLM',
        duration: 3000,
        success: true,
      },
    }),
  ]);

  console.log('✅ Created AI usage logs');

  // Create Insights
  await Promise.all([
    prisma.teacherInsight.create({
      data: {
        teacherId: teacher1.id,
        studentId: student1.id,
        type: 'Performance',
        title: 'Strong Performance in Mathematics',
        description: 'Student has shown consistent improvement in mathematical concepts, particularly in fractions and multiplication. Recommend continuing with advanced topics.',
        recommendation: 'Introduce more challenging problems to further develop problem-solving skills.',
        aiGenerated: true,
      },
    }),
    prisma.teacherInsight.create({
      data: {
        teacherId: teacher2.id,
        studentId: student2.id,
        type: 'Intervention',
        title: 'Additional Reading Support Needed',
        description: 'Student would benefit from more phonics practice and sight word recognition activities.',
        recommendation: 'Consider implementing daily reading exercises and vocabulary building activities.',
        aiGenerated: true,
      },
    }),
    prisma.teacherInsight.create({
      data: {
        teacherId: teacher1.id,
        studentId: student3.id,
        type: 'Engagement',
        title: 'High Engagement in Interactive Activities',
        description: 'Student shows exceptional engagement in hands-on and visual learning activities.',
        recommendation: 'Continue incorporating interactive elements in lessons to maintain engagement.',
        aiGenerated: true,
      },
    }),
  ]);

  console.log('✅ Created insights');

  // Create Feedback
  await Promise.all([
    prisma.feedback.create({
      data: {
        userId: parent1.id,
        type: 'GENERAL',
        rating: 5,
        comments: 'The platform is very helpful for my children. The accessibility features are excellent.',
      },
    }),
    prisma.feedback.create({
      data: {
        userId: teacher1.id,
        type: 'SUS',
        rating: 4,
        comments: 'System is generally easy to use. Could improve the lesson creation interface.',
      },
    }),
  ]);

  console.log('✅ Created feedback records');

  console.log('🎉 Database seed completed successfully!');
  console.log('\n📝 Test Accounts:');
  console.log('Admin: admin@school.edu / password123');
  console.log('Teacher: teacher1@school.edu / password123');
  console.log('Teacher: teacher2@school.edu / password123');
  console.log('Student: student1@school.edu / password123');
  console.log('Student: student2@school.edu / password123');
  console.log('Student: student3@school.edu / password123');
  console.log('Student: student4@school.edu / password123');
  console.log('Student: student5@school.edu / password123');
  console.log('Parent: parent1@school.edu / password123');
  console.log('Parent: parent2@school.edu / password123');
}

seed()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
