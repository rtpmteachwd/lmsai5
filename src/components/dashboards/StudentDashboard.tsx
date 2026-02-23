'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  BookOpen,
  Clock,
  Calendar,
  Award,
  Target,
  CheckCircle2,
  Mic,
  Volume2,
  MessageSquare,
  Hand,
  ArrowRight,
  UserCheck,
  Users,
  Loader2,
} from 'lucide-react';
import { useAccessibilityStore } from '@/lib/store/accessibility';
import { AccessibilityToolbar } from '@/components/accessibility/AccessibilityToolbar';
import { SpeechToText } from '@/components/ai-tools/SpeechToText';
import { TextToSpeech } from '@/components/ai-tools/TextToSpeech';
import { PredictiveCommunication } from '@/components/ai-tools/PredictiveCommunication';
import { SignLanguageRecognition } from '@/components/ai-tools/SignLanguageRecognition';

interface StudentDashboardProps {
  onLogout?: () => void;
}

export function StudentDashboard({ onLogout }: StudentDashboardProps) {
  const [activeTab, setActiveTab] = useState('lessons');
  const [user, setUser] = useState<any>(null);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeAITool, setActiveAITool] = useState<string | null>(null);
  const { textToSpeechEnabled } = useAccessibilityStore();

  // Teacher enrollment state
  const [teachers, setTeachers] = useState<any[]>([]);
  const [teachersLoading, setTeachersLoading] = useState(false);
  const [currentEnrollment, setCurrentEnrollment] = useState<any>(null);
  const [showEnrollDialog, setShowEnrollDialog] = useState(false);
  const [enrollForm, setEnrollForm] = useState({ teacherId: '', section: '', gradeLevel: '' });
  const [enrolling, setEnrolling] = useState(false);
  const [availableGradeLevels, setAvailableGradeLevels] = useState<string[]>([]);
  const [availableSections, setAvailableSections] = useState<string[]>([]);

  useEffect(() => {
    const userData = localStorage.getItem('user_data');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
    fetchEnrollment();
  }, []);

  useEffect(() => {
    if (activeTab === 'enrollment') {
      fetchTeachers();
    }
  }, [activeTab]);

  const fetchDashboard = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/dashboard', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await response.json();
      setDashboardData(data);
    } catch (error) {
      console.error('Failed to fetch dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchEnrollment = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/enrollments', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await response.json();
      setCurrentEnrollment(data);
    } catch (error) {
      console.error('Failed to fetch enrollment:', error);
    }
  };

  const fetchTeachers = async () => {
    setTeachersLoading(true);
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/teachers', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await response.json();
      setTeachers(data.teachers || []);
    } catch (error) {
      console.error('Failed to fetch teachers:', error);
    } finally {
      setTeachersLoading(false);
    }
  };

  const loadTeacherOptions = async (teacherId: string) => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`/api/teachers?teacherId=${teacherId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await response.json();
      const teacher = data.teachers?.find((t: any) => t.id === teacherId);
      if (teacher) {
        setAvailableGradeLevels(teacher.gradeLevels || []);
        setAvailableSections([]); // Reset sections
      }
    } catch (error) {
      console.error('Failed to load teacher options:', error);
    }
  };

  const loadSections = async (gradeLevel: string) => {
    if (!enrollForm.teacherId) return;
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`/api/teachers/sections?teacherId=${enrollForm.teacherId}&gradeLevel=${gradeLevel}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await response.json();
      setAvailableSections(data.sections || []);
    } catch (error) {
      console.error('Failed to load sections:', error);
    }
  };

  const handleEnroll = async () => {
    if (!enrollForm.teacherId || !enrollForm.section || !enrollForm.gradeLevel) {
      alert('Please fill in all required fields');
      return;
    }

    setEnrolling(true);
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/enrollments', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(enrollForm),
      });

      const result = await response.json();
      setShowEnrollDialog(false);
      setEnrollForm({ teacherId: '', section: '', gradeLevel: '' });

      if (result.success) {
        alert(result.message || 'Enrolled successfully!');
        await fetchEnrollment();
        await fetchTeachers();
      } else {
        alert(result.error || 'Failed to enroll');
      }
    } catch (error) {
      console.error('Failed to enroll:', error);
      alert('Failed to enroll. Please try again.');
    } finally {
      setEnrolling(false);
    }
  };

  const handleStartQuiz = (quiz: any) => {
    // TODO: Navigate to quiz taking interface
    // For now, just alert the user
    alert(`Starting quiz: ${quiz.title}\n\nQuiz taking interface will be implemented in a future update.`);
  };

  const speakText = (text: string) => {
    if ('speechSynthesis' in window && textToSpeechEnabled) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1;
      utterance.pitch = 1;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Calculate real progress
  const progressRecords = dashboardData?.progress || [];
  const completedLessons = progressRecords.filter((p: any) => p.completed);
  const totalLessons = progressRecords.length || 1;
  const overallProgress = totalLessons > 0
    ? Math.round((completedLessons.length / totalLessons) * 100) : 0;
  const averageScore = completedLessons.length > 0
    ? Math.round(completedLessons.reduce((sum: number, p: any) => sum + (p.score || 0), 0) / completedLessons.length)
    : 0;

  return (
    <div className="min-h-screen bg-background">
      <AccessibilityToolbar />
      <header className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
              <BookOpen className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Student Dashboard</h1>
              <p className="text-xs text-muted-foreground">Welcome, {user?.name}</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={onLogout}>
            Sign Out
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {activeAITool ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Button
              variant="outline"
              onClick={() => setActiveAITool(null)}
              className="mb-6"
            >
              ← Back to Dashboard
            </Button>
            {activeAITool === 'asr' && <SpeechToText />}
            {activeAITool === 'tts' && <TextToSpeech />}
            {activeAITool === 'llm' && <PredictiveCommunication />}
            {activeAITool === 'vlm' && <SignLanguageRecognition />}
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            {loading ? (
              <div className="text-center py-12">
                <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
                <p className="text-muted-foreground">Loading...</p>
              </div>
            ) : (
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-5 mb-8">
                  <TabsTrigger value="lessons" className="gap-2">
                    <BookOpen className="h-4 w-4" />
                    Lessons
                  </TabsTrigger>
                  <TabsTrigger value="progress" className="gap-2">
                    <Target className="h-4 w-4" />
                    Progress
                  </TabsTrigger>
                  <TabsTrigger value="assignments" className="gap-2">
                    <Award className="h-4 w-4" />
                    Assignments
                  </TabsTrigger>
                  <TabsTrigger value="enrollment" className="gap-2">
                    <Users className="h-4 w-4" />
                    Enrollment
                  </TabsTrigger>
                  <TabsTrigger value="ai-tools" className="gap-2">
                    <Mic className="h-4 w-4" />
                    AI Tools
                  </TabsTrigger>
                </TabsList>

                {/* Lessons Tab */}
                <TabsContent value="lessons" className="space-y-6">
                  <h2 className="text-2xl font-bold mb-4">Available Lessons</h2>
                  {dashboardData?.lessons && dashboardData.lessons.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {dashboardData.lessons.slice(0, 6).map((lesson: any, index: number) => (
                        <motion.div
                          key={lesson.id || index}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                        >
                          <Card className="h-full hover:shadow-lg transition-shadow">
                            <CardHeader>
                              <CardTitle className="line-clamp-1">{lesson.title}</CardTitle>
                              <CardDescription className="line-clamp-2">{lesson.description}</CardDescription>
                            </CardHeader>
                            <CardContent>
                              <div className="flex items-center justify-between">
                                <Badge variant="secondary">{lesson.subject}</Badge>
                                <Button size="sm" onClick={() => speakText(lesson.title)}>
                                  <Volume2 className="h-4 w-4 mr-2" />
                                  Start
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <Card>
                      <CardContent className="py-8 text-center">
                        <p className="text-muted-foreground">No lessons available yet. Check back later!</p>
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>

                {/* Progress Tab */}
                <TabsContent value="progress" className="space-y-6">
                  <h2 className="text-2xl font-bold mb-4">My Progress</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle>Overall Progress</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="text-4xl font-bold text-center">{overallProgress}%</div>
                        <Progress value={overallProgress} className="h-2" />
                        <div className="text-sm text-muted-foreground text-center">
                          {completedLessons.length} of {totalLessons} lessons completed
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader>
                        <CardTitle>Average Score</CardTitle>
                      </CardHeader>
                      <CardContent className="text-center">
                        <div className="text-4xl font-bold text-primary">{averageScore}%</div>
                        <p className="text-sm text-muted-foreground mt-2">Across all completed lessons</p>
                      </CardContent>
                    </Card>
                  </div>
                  <h3 className="text-xl font-semibold mt-8 mb-4">Recent Activity</h3>
                  {progressRecords.length > 0 ? (
                    <div className="space-y-4">
                      {progressRecords.slice(0, 5).map((item: any, index: number) => (
                        <Card key={item.id || index}>
                          <CardContent className="py-4">
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="font-medium">{item.lesson?.title || 'Untitled Lesson'}</p>
                                <p className="text-sm text-muted-foreground">
                                  {item.completed ? (
                                    <span className="flex items-center gap-1 text-green-600">
                                      <CheckCircle2 className="h-4 w-4" />
                                      Completed
                                    </span>
                                  ) : (
                                    <span className="flex items-center gap-1">
                                      <Clock className="h-4 w-4" />
                                      In Progress
                                    </span>
                                  )}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                  {item.completed && item.completedAt ? (
                                    `Completed: ${new Date(item.completedAt).toLocaleDateString()}`
                                  ) : (
                                    `Started: ${new Date(item.createdAt).toLocaleDateString()}`
                                  )}
                                </p>
                              </div>
                              {item.score && <Badge>{Math.round(item.score)}%</Badge>}
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <Card>
                      <CardContent className="py-8 text-center">
                        <p className="text-muted-foreground">No progress recorded yet. Start learning!</p>
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>

                {/* Assignments Tab */}
                <TabsContent value="assignments" className="space-y-6">
                  <h2 className="text-2xl font-bold mb-4">My Assignments</h2>
                  {dashboardData?.assignments && dashboardData.assignments.length > 0 ? (
                    <div className="space-y-4">
                      {dashboardData.assignments.map((assignment: any, index: number) => (
                        <motion.div
                          key={assignment.id || index}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                        >
                          <Card>
                            <CardContent className="py-4">
                              <div className="flex items-center justify-between">
                                <div>
                                  <p className="font-semibold">{assignment.title}</p>
                                  <p className="text-sm text-muted-foreground">Max Score: {assignment.maxScore}</p>
                                  {assignment.dueDate && (
                                    <p className={`text-xs ${
                                      new Date(assignment.dueDate) < new Date() ? 'text-red-600 font-medium' : 'text-muted-foreground'
                                    }`}>
                                      {assignment.allowLate && new Date(assignment.dueDate) < new Date()
                                        ? 'Late submissions allowed'
                                        : `Due: ${new Date(assignment.dueDate).toLocaleString()}`
                                      }
                                    </p>
                                  )}
                                </div>
                                {assignment.submissions && assignment.submissions.length > 0 ? (
                                  <Badge variant="secondary">Submitted</Badge>
                                ) : (
                                  <Badge variant="outline">Start</Badge>
                                )}
                              </div>
                            </CardContent>
                          </Card>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <Card>
                      <CardContent className="py-8 text-center">
                        <p className="text-muted-foreground">No assignments available yet.</p>
                      </CardContent>
                    </Card>
                  )}

                  {/* Quizzes Section */}
                  <h2 className="text-2xl font-bold mb-4 mt-8">Quizzes & Exams</h2>
                  {dashboardData?.quizzes && dashboardData.quizzes.length > 0 ? (
                    <div className="space-y-4">
                      {dashboardData.quizzes.map((quiz: any, index: number) => {
                        const attempt = dashboardData.quizAttempts?.find((a: any) => a.quizId === quiz.id);
                        const isDeadlinePassed = quiz.deadline && new Date(quiz.deadline) < new Date();
                        const isCompleted = attempt && attempt.completedAt;

                        return (
                          <motion.div
                            key={quiz.id || index}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: (dashboardData.assignments.length + index) * 0.1 }}
                          >
                            <Card className={isDeadlinePassed && !isCompleted ? 'border-red-500' : ''}>
                              <CardContent className="py-4">
                                <div className="flex items-center justify-between">
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-2">
                                      <p className="font-semibold">{quiz.title}</p>
                                      <Badge variant={quiz.quizType === 'EXAM' ? 'default' : 'secondary'}>
                                        {quiz.quizType}
                                      </Badge>
                                    </div>
                                    <p className="text-sm text-muted-foreground mb-1">
                                      {quiz.questions?.length || 0} questions • Max Score: {quiz.maxScore}
                                    </p>
                                    {quiz.timeLimit && (
                                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                                        <Clock className="h-3 w-3" />
                                        Time Limit: {quiz.timeLimit} minutes
                                      </p>
                                    )}
                                    {quiz.deadline && (
                                      <p className={`text-xs flex items-center gap-1 ${
                                        isDeadlinePassed && !isCompleted ? 'text-red-600 font-medium' : 'text-muted-foreground'
                                      }`}>
                                        <Calendar className="h-3 w-3" />
                                        Deadline: {new Date(quiz.deadline).toLocaleString()}
                                        {isDeadlinePassed && !isCompleted && ' (Overdue)'}
                                      </p>
                                    )}
                                  </div>
                                  {isCompleted ? (
                                    <Badge variant="default" className="ml-4">
                                      {attempt.passed ? 'Passed' : 'Attempted'}
                                      {attempt.score !== null && ` (${attempt.score}/${quiz.maxScore})`}
                                    </Badge>
                                  ) : isDeadlinePassed ? (
                                    <Badge variant="destructive" className="ml-4">
                                      Overdue
                                    </Badge>
                                  ) : (
                                    <Button
                                      size="sm"
                                      className="ml-4"
                                      onClick={() => handleStartQuiz(quiz)}
                                    >
                                      Start Quiz
                                    </Button>
                                  )}
                                </div>
                              </CardContent>
                            </Card>
                          </motion.div>
                        );
                      })}
                    </div>
                  ) : (
                    <Card>
                      <CardContent className="py-8 text-center">
                        <p className="text-muted-foreground">No quizzes available yet.</p>
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>

                {/* Enrollment Tab */}
                <TabsContent value="enrollment" className="space-y-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold">My Teacher</h2>
                    {currentEnrollment ? (
                      <Badge variant="default">Enrolled</Badge>
                    ) : (
                      <Button onClick={() => setShowEnrollDialog(true)}>
                        Enroll with Teacher
                      </Button>
                    )}
                  </div>

                  {/* Current Enrollment Details Card */}
                  {currentEnrollment ? (
                    <Card className="mt-6">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle>Enrollment Details</CardTitle>
                          <Badge variant={
                            currentEnrollment.status === 'approved' ? 'default' :
                            currentEnrollment.status === 'rejected' ? 'destructive' :
                            'secondary'
                          }>
                            {currentEnrollment.status === 'approved' ? 'Active' :
                             currentEnrollment.status === 'rejected' ? 'Rejected' :
                             currentEnrollment.status === 'pending' ? 'Pending Approval' :
                             'Unknown'}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Teacher</Label>
                            <div className="text-sm">
                              <p className="font-medium">{currentEnrollment.teacherName || 'Teacher'}</p>
                              <p className="text-muted-foreground">{currentEnrollment.teacherEmail || ''}</p>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label>Subjects</Label>
                            <div className="text-sm text-muted-foreground">
                              {currentEnrollment.subjects?.join(', ') || 'Not specified'}
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label>Grade Level</Label>
                            <div className="text-sm text-muted-foreground">
                              {currentEnrollment.gradeLevel || 'Not specified'}
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label>Section</Label>
                            <div className="text-sm text-muted-foreground">
                              {currentEnrollment.section || 'Not specified'}
                            </div>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>Enrolled Since</Label>
                          <div className="text-sm text-muted-foreground">
                            {currentEnrollment.enrolledAt
                              ? `Enrolled on ${new Date(currentEnrollment.enrolledAt).toLocaleDateString()}`
                              : 'Not enrolled'
                            }
                          </div>
                        </div>

                        <div className="mt-6">
                          <Button
                            variant="outline"
                            onClick={() => setShowEnrollDialog(true)}
                          >
                            Change Enrollment
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ) : (
                    <Card className="mt-6">
                      <CardContent className="py-8 text-center">
                        <UserCheck className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                        <p className="text-muted-foreground mb-4">
                          No teacher enrolled yet. Click "Enroll with Teacher" to get started!
                        </p>
                      </CardContent>
                    </Card>
                  )}

                  {/* Available Teachers */}
                  <Card className="mt-6">
                    <CardHeader>
                      <CardTitle>Available Teachers</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {teachersLoading ? (
                        <div className="text-center py-12">
                          <Loader2 className="h-8 w-8 animate-spin mx-auto" />
                          <p className="text-muted-foreground mt-2">Loading teachers...</p>
                        </div>
                      ) : teachers.length > 0 ? (
                        <div className="space-y-4">
                          {teachers.map((teacher: any) => (
                            <div key={teacher.id} className="border rounded-lg p-4 space-y-3">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white">
                                    <Users className="h-5 w-5" />
                                  </div>
                                  <div>
                                    <p className="font-semibold">{teacher.name}</p>
                                    <p className="text-sm text-muted-foreground">
                                      {teacher.subjects?.join(', ') || 'No subjects specified'}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Badge variant="secondary">
                                    {teacher.gradeLevel || 'All Grades'}
                                  </Badge>
                                  <Badge variant="outline">
                                    {teacher.enrolledCount || 0} students
                                  </Badge>
                                </div>
                              </div>
                              <Button
                                variant="outline"
                                size="sm"
                                className="w-full"
                                onClick={() => {
                                  setEnrollForm({
                                    teacherId: teacher.id,
                                    section: '',
                                    gradeLevel: teacher.gradeLevel || '',
                                  });
                                  setShowEnrollDialog(true);
                                }}
                              >
                                Enroll with {teacher.name}
                              </Button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-12">
                          <p className="text-muted-foreground">
                            No teachers available. Teachers may not have their profiles configured.
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* AI Tools Tab */}
                <TabsContent value="ai-tools" className="space-y-6">
                  <h2 className="text-2xl font-bold mb-4">AI Assistive Tools</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                      <CardContent className="py-6 text-center">
                        <Mic className="h-12 w-12 mx-auto mb-4 text-emerald-600" />
                        <h3 className="font-semibold mb-2">Speech-to-Text</h3>
                        <p className="text-sm text-muted-foreground mb-4">Transcribe your speech to text</p>
                        <Button className="w-full" onClick={() => setActiveAITool('asr')}>
                          Open Tool
                          <ArrowRight className="h-4 w-4 ml-2" />
                        </Button>
                      </CardContent>
                    </Card>
                    <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                      <CardContent className="py-6 text-center">
                        <Volume2 className="h-12 w-12 mx-auto mb-4 text-blue-600" />
                        <h3 className="font-semibold mb-2">Text-to-Speech</h3>
                        <p className="text-sm text-muted-foreground mb-4">Listen to text read aloud</p>
                        <Button className="w-full" onClick={() => setActiveAITool('tts')}>
                          Open Tool
                          <ArrowRight className="h-4 w-4 ml-2" />
                        </Button>
                      </CardContent>
                    </Card>
                    <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                      <CardContent className="py-6 text-center">
                        <MessageSquare className="h-12 w-12 mx-auto mb-4 text-purple-600" />
                        <h3 className="font-semibold mb-2">Predictive Communication</h3>
                        <p className="text-sm text-muted-foreground mb-4">AI-powered word suggestions</p>
                        <Button className="w-full" onClick={() => setActiveAITool('llm')}>
                          Open Tool
                          <ArrowRight className="h-4 w-4 ml-2" />
                        </Button>
                      </CardContent>
                    </Card>
                    <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                      <CardContent className="py-6 text-center">
                        <Hand className="h-12 w-12 mx-auto mb-4 text-orange-600" />
                        <h3 className="font-semibold mb-2">Sign Language Recognition</h3>
                        <p className="text-sm text-muted-foreground mb-4">Translate sign language to text</p>
                        <Button className="w-full" onClick={() => setActiveAITool('vlm')}>
                          Open Tool
                          <ArrowRight className="h-4 w-4 ml-2" />
                        </Button>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>
              </Tabs>
            )}
          </motion.div>
        )}
      </main>

      {/* Enrollment Dialog */}
      <Dialog open={showEnrollDialog} onOpenChange={setShowEnrollDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Enroll with Teacher</DialogTitle>
            <DialogDescription>
              Select a teacher to enroll with their class and section
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="teacher">Teacher *</Label>
              <Select
                value={enrollForm.teacherId}
                onValueChange={(value) => {
                  setEnrollForm({ ...enrollForm, teacherId: value, gradeLevel: '', section: '' });
                  loadTeacherOptions(value);
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a teacher" />
                </SelectTrigger>
                <SelectContent>
                  {teachers.map((teacher: any) => (
                    <SelectItem key={teacher.id} value={teacher.id}>
                      {teacher.name} - {teacher.subjects?.join(', ') || 'All Subjects'} ({teacher.enrolledCount || 0} students)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="gradeLevel">Grade Level *</Label>
              <Select
                value={enrollForm.gradeLevel}
                onValueChange={(value) => {
                  setEnrollForm({ ...enrollForm, gradeLevel: value, section: '' });
                  loadSections(value);
                }}
                disabled={!enrollForm.teacherId || availableGradeLevels.length === 0}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select grade level" />
                </SelectTrigger>
                <SelectContent>
                  {availableGradeLevels.map((gl) => (
                    <SelectItem key={gl} value={gl}>
                      {gl}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="section">Section *</Label>
              <Select
                value={enrollForm.section}
                onValueChange={(value) => setEnrollForm({ ...enrollForm, section: value })}
                disabled={!enrollForm.gradeLevel || availableSections.length === 0}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select section" />
                </SelectTrigger>
                <SelectContent>
                  {availableSections.map((sec) => (
                    <SelectItem key={sec} value={sec}>
                      {sec}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEnrollDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleEnroll} disabled={enrolling}>
              {enrolling ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Enrolling...
                </>
              ) : (
                'Enroll'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
