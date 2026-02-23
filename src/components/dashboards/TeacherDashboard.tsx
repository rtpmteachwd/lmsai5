'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Users,
  BookOpen,
  TrendingUp,
  Lightbulb,
  Plus,
  LogOut,
  Loader2,
  FileText,
  Upload,
  Award,
  ClipboardList,
} from 'lucide-react';
import { AccessibilityToolbar } from '@/components/accessibility/AccessibilityToolbar';

interface TeacherDashboardProps {
  onLogout?: () => void;
}

export function TeacherDashboard({ onLogout }: TeacherDashboardProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [user, setUser] = useState<any>(null);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [showCreateLesson, setShowCreateLesson] = useState(false);
  const [loading, setLoading] = useState(true);
  const [insights, setInsights] = useState<any[]>([]);
  const [insightsLoading, setInsightsLoading] = useState(false);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [quizzes, setQuizzes] = useState<any[]>([]);

  const [lessonForm, setLessonForm] = useState({
    title: '',
    description: '',
    content: '',
    subject: '',
    gradeLevel: '',
  });
  const [creatingLesson, setCreatingLesson] = useState(false);
  const [resourceFile, setResourceFile] = useState<File | null>(null);

  // Assignment creation states
  const [showCreateAssignment, setShowCreateAssignment] = useState(false);
  const [assignmentForm, setAssignmentForm] = useState({
    title: '',
    description: '',
    instructions: '',
    maxScore: 100,
    dueDate: '',
    allowLate: true,
  });
  const [creatingAssignment, setCreatingAssignment] = useState(false);

  // Quiz creation states
  const [showCreateQuiz, setShowCreateQuiz] = useState(false);
  const [quizForm, setQuizForm] = useState({
    title: '',
    description: '',
    instructions: '',
    quizType: 'QUIZ',
    maxScore: 100,
    timeLimit: 30,
    deadline: '',
    allowRetake: false,
    randomizeOrder: false,
  });
  const [creatingQuiz, setCreatingQuiz] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem('user_data');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, []);

  useEffect(() => {
    if (activeTab === 'insights') {
      fetchInsights();
    } else if (activeTab === 'assignments') {
      fetchAssignments();
    } else if (activeTab === 'quizzes') {
      fetchQuizzes();
    }
  }, [activeTab]);

  const fetchDashboard = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/dashboard', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      setDashboardData(data);
    } catch (error) {
      console.error('Failed to fetch dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchInsights = async () => {
    setInsightsLoading(true);
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/insights', {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      setInsights(data.insights || []);
    } catch (error) {
      console.error('Failed to fetch insights:', error);
    } finally {
      setInsightsLoading(false);
    }
  };

  const fetchAssignments = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/assignments', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      setAssignments(data.assignments || []);
    } catch (error) {
      console.error('Failed to fetch assignments:', error);
    }
  };

  const fetchQuizzes = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/quizzes', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      setQuizzes(data.quizzes || []);
    } catch (error) {
      console.error('Failed to fetch quizzes:', error);
    }
  };

  const handleCreateLesson = async () => {
    if (!lessonForm.title || !lessonForm.subject || !lessonForm.gradeLevel) {
      alert('Please fill in all required fields');
      return;
    }

    setCreatingLesson(true);
    try {
      const token = localStorage.getItem('auth_token');

      // If file is selected, use FormData
      if (resourceFile) {
        const formData = new FormData();
        formData.append('title', lessonForm.title);
        formData.append('description', lessonForm.description);
        formData.append('content', lessonForm.content);
        formData.append('subject', lessonForm.subject);
        formData.append('gradeLevel', lessonForm.gradeLevel);
        formData.append('resource', resourceFile);

        const response = await fetch('/api/lessons', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            // Don't set Content-Type for FormData, let browser set it
          },
          body: formData,
        });
      } else {
        const response = await fetch('/api/lessons', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            title: lessonForm.title,
            description: lessonForm.description,
            content: lessonForm.content,
            subject: lessonForm.subject,
            gradeLevel: lessonForm.gradeLevel,
          }),
        });
      }

      const result = await response.json();

      if (response.ok) {
        setShowCreateLesson(false);
        setLessonForm({
          title: '',
          description: '',
          content: '',
          subject: '',
          gradeLevel: '',
        });
        setResourceFile(null);
        fetchDashboard(); // Refresh dashboard data
        alert('Lesson created successfully!');
      } else {
        alert(result.error || 'Failed to create lesson');
      }
    } catch (error) {
      console.error('Failed to create lesson:', error);
      alert('Failed to create lesson. Please try again.');
    } finally {
      setCreatingLesson(false);
    }
  };

  const generateInsights = async (studentId: string) => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/insights', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ studentId }),
      });
      const data = await response.json();
      setInsights(data.insights || []);
    } catch (error) {
      console.error('Failed to fetch insights:', error);
      alert('Failed to generate insights');
    } finally {
      setInsightsLoading(false);
    }
  };

  const handleCreateAssignment = async () => {
    if (!assignmentForm.title) {
      alert('Please enter assignment title');
      return;
    }

    setCreatingAssignment(true);
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/assignments', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(assignmentForm),
      });

      const result = await response.json();
      if (result.success) {
        setShowCreateAssignment(false);
        setAssignmentForm({
          title: '',
          description: '',
          instructions: '',
          maxScore: 100,
          dueDate: '',
          allowLate: true,
        });
        fetchAssignments();
        alert('Assignment created successfully!');
      } else {
        alert(result.error || 'Failed to create assignment');
      }
    } catch (error) {
      console.error('Failed to create assignment:', error);
      alert('Failed to create assignment. Please try again.');
    } finally {
      setCreatingAssignment(false);
    }
  };

  const handleCreateQuiz = async () => {
    if (!quizForm.title) {
      alert('Please enter quiz title');
      return;
    }

    setCreatingQuiz(true);
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/quizzes', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(quizForm),
      });

      const result = await response.json();
      if (result.success) {
        setShowCreateQuiz(false);
        setQuizForm({
          title: '',
          description: '',
          instructions: '',
          quizType: 'QUIZ',
          maxScore: 100,
          timeLimit: 30,
          deadline: '',
          allowRetake: false,
          randomizeOrder: false,
        });
        fetchQuizzes();
        alert('Quiz created successfully!');
      } else {
        alert(result.error || 'Failed to create quiz');
      }
    } catch (error) {
      console.error('Failed to create quiz:', error);
      alert('Failed to create quiz. Please try again.');
    } finally {
      setCreatingQuiz(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <AccessibilityToolbar />
      <header className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
              <BookOpen className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Teacher Panel</h1>
              <p className="text-xs text-muted-foreground">Welcome, {user?.name}</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={onLogout}>
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-6 mb-8">
              <TabsTrigger value="overview" className="gap-2">
                <TrendingUp className="h-4 w-4" />
                Overview
              </TabsTrigger>
              <TabsTrigger value="lessons" className="gap-2">
                <BookOpen className="h-4 w-4" />
                My Lessons
              </TabsTrigger>
              <TabsTrigger value="assignments" className="gap-2">
                <ClipboardList className="h-4 w-4" />
                Assignments
              </TabsTrigger>
              <TabsTrigger value="quizzes" className="gap-2">
                <Award className="h-4 w-4" />
                Quizzes
              </TabsTrigger>
              <TabsTrigger value="students" className="gap-2">
                <Users className="h-4 w-4" />
                Students
              </TabsTrigger>
              <TabsTrigger value="insights" className="gap-2">
                <Lightbulb className="h-4 w-4" />
                AI Insights
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Total Students</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-4xl font-bold text-center">{dashboardData?.students?.length || 0}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>My Lessons</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-4xl font-bold text-center">{dashboardData?.lessons?.length || 0}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>Recent Submissions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-4xl font-bold text-center">{dashboardData?.submissions?.length || 0}</div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="lessons" className="space-y-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold">My Lessons</h2>
                <Button onClick={() => setShowCreateLesson(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Lesson
                </Button>
              </div>
              {loading ? (
                <div className="text-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin mx-auto" />
                  <p className="text-muted-foreground mt-2">Loading...</p>
                </div>
              ) : dashboardData?.lessons && dashboardData.lessons.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {dashboardData.lessons.map((lesson: any, index: number) => (
                    <Card key={lesson.id || index}>
                      <CardHeader>
                        <CardTitle className="line-clamp-1">{lesson.title}</CardTitle>
                        <CardDescription className="line-clamp-2">{lesson.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">{lesson.subject}</span>
                          <Badge variant={lesson.isPublished ? 'default' : 'secondary'}>
                            {lesson.isPublished ? 'Published' : 'Draft'}
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="py-8 text-center">
                    <p className="text-muted-foreground">No lessons yet. Create your first lesson!</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="assignments" className="space-y-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold">My Assignments</h2>
                <Button onClick={() => setShowCreateAssignment(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Assignment
                </Button>
              </div>
              {assignments.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {assignments.map((assignment: any, index: number) => (
                    <Card key={assignment.id || index}>
                      <CardHeader>
                        <CardTitle className="line-clamp-1">{assignment.title}</CardTitle>
                        <CardDescription className="line-clamp-2">{assignment.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Max Score:</span>
                            <span>{assignment.maxScore}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Submissions:</span>
                            <span>{assignment.submissions?.length || 0}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Status:</span>
                            <Badge variant={assignment.isPublished ? 'default' : 'secondary'}>
                              {assignment.isPublished ? 'Published' : 'Draft'}
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="py-8 text-center">
                    <p className="text-muted-foreground">No assignments yet. Create your first assignment!</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="quizzes" className="space-y-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold">My Quizzes</h2>
                <Button onClick={() => setShowCreateQuiz(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Quiz
                </Button>
              </div>
              {quizzes.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {quizzes.map((quiz: any, index: number) => (
                    <Card key={quiz.id || index}>
                      <CardHeader>
                        <CardTitle className="line-clamp-1">{quiz.title}</CardTitle>
                        <CardDescription className="line-clamp-2">{quiz.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Questions:</span>
                            <span>{quiz.questions?.length || 0}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Max Score:</span>
                            <span>{quiz.maxScore}</span>
                          </div>
                          {quiz.timeLimit && (
                            <div className="flex items-center justify-between">
                              <span className="text-muted-foreground">Time Limit:</span>
                              <span>{quiz.timeLimit} min</span>
                            </div>
                          )}
                          {quiz.deadline && (
                            <div className="flex items-center justify-between">
                              <span className="text-muted-foreground">Deadline:</span>
                              <span>{new Date(quiz.deadline).toLocaleDateString()}</span>
                            </div>
                          )}
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Status:</span>
                            <Badge variant={quiz.isPublished ? 'default' : 'secondary'}>
                              {quiz.isPublished ? 'Published' : 'Draft'}
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="py-8 text-center">
                    <p className="text-muted-foreground">No quizzes yet. Create your first quiz!</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="students" className="space-y-6">
              <h2 className="text-2xl font-bold mb-4">My Students</h2>
              {loading ? (
                <div className="text-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin mx-auto" />
                  <p className="text-muted-foreground mt-2">Loading...</p>
                </div>
              ) : dashboardData?.students && dashboardData.students.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {dashboardData.students.map((student: any, index: number) => (
                    <motion.div
                      key={student.id || index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Card>
                        <CardContent className="py-4">
                          <p className="font-medium">{student.name || 'Student'}</p>
                          <p className="text-sm text-muted-foreground">Grade: {student.gradeLevel}</p>
                          <p className="text-sm text-muted-foreground">Section: {student.section || 'N/A'}</p>
                          <Button size="sm" className="w-full mt-2" onClick={() => generateInsights(student.id)}>
                            <Lightbulb className="h-4 w-4 mr-2" />
                            Get AI Insights
                          </Button>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="py-8 text-center">
                    <p className="text-muted-foreground">No students found.</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="insights" className="space-y-6">
              <h2 className="text-2xl font-bold mb-4">AI-Generated Insights</h2>
              {insightsLoading ? (
                <div className="text-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin mx-auto" />
                  <p className="text-muted-foreground mt-2">Generating insights...</p>
                </div>
              ) : insights && insights.length > 0 ? (
                <div className="space-y-4">
                  {insights.map((insight: any, index: number) => (
                    <Card key={insight.id || index}>
                      <CardContent className="py-4">
                        <div className="flex items-start gap-3">
                          <Badge variant="outline" className="mt-1">{insight.type}</Badge>
                          <div>
                            <p className="font-semibold">{insight.title}</p>
                            <p className="text-sm text-muted-foreground">{insight.description}</p>
                            {insight.recommendation && (
                              <p className="text-xs text-muted-foreground mt-1">
                                Recommendation: {insight.recommendation}
                              </p>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="py-8 text-center">
                    <p className="text-muted-foreground">No AI insights generated yet. Click "Get AI Insights" on a student to generate insights!</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </motion.div>
      </main>

      {/* Create Lesson Dialog */}
      <Dialog open={showCreateLesson} onOpenChange={setShowCreateLesson}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Lesson</DialogTitle>
            <DialogDescription>
              Fill in the details to create a new lesson for your students.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="title">Lesson Title *</Label>
              <Input
                id="title"
                placeholder="Enter lesson title"
                value={lessonForm.title}
                onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="subject">Subject *</Label>
              <Select
                value={lessonForm.subject}
                onValueChange={(value) => setLessonForm({ ...lessonForm, subject: value })}
              >
                <SelectTrigger id="subject">
                  <SelectValue placeholder="Select a subject" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Mathematics">Mathematics</SelectItem>
                  <SelectItem value="English">English</SelectItem>
                  <SelectItem value="Science">Science</SelectItem>
                  <SelectItem value="History">History</SelectItem>
                  <SelectItem value="Art">Art</SelectItem>
                  <SelectItem value="Physical Education">Physical Education</SelectItem>
                  <SelectItem value="Special Education">Special Education</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="gradeLevel">Grade Level *</Label>
              <Select
                value={lessonForm.gradeLevel}
                onValueChange={(value) => setLessonForm({ ...lessonForm, gradeLevel: value })}
              >
                <SelectTrigger id="gradeLevel">
                  <SelectValue placeholder="Select a grade level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="K">Kindergarten</SelectItem>
                  <SelectItem value="1">Grade 1</SelectItem>
                  <SelectItem value="2">Grade 2</SelectItem>
                  <SelectItem value="3">Grade 3</SelectItem>
                  <SelectItem value="4">Grade 4</SelectItem>
                  <SelectItem value="5">Grade 5</SelectItem>
                  <SelectItem value="6">Grade 6</SelectItem>
                  <SelectItem value="7">Grade 7</SelectItem>
                  <SelectItem value="8">Grade 8</SelectItem>
                  <SelectItem value="9">Grade 9</SelectItem>
                  <SelectItem value="10">Grade 10</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Enter a brief description of the lesson"
                value={lessonForm.description}
                onChange={(e) => setLessonForm({ ...lessonForm, description: e.target.value })}
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="content">Lesson Content</Label>
              <Textarea
                id="content"
                placeholder="Enter the main content of the lesson"
                value={lessonForm.content}
                onChange={(e) => setLessonForm({ ...lessonForm, content: e.target.value })}
                rows={6}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="resource">Supplementary Material (Optional)</Label>
              <div className="flex items-center gap-3">
                <Input
                  id="resource"
                  type="file"
                  accept=".pdf,.ppt,.pptx,.doc,.docx,.txt"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setResourceFile(file);
                    }
                  }}
                  className="flex-1"
                />
                {resourceFile && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <FileText className="h-4 w-4" />
                    <span className="truncate max-w-[200px]">{resourceFile.name}</span>
                  </div>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                Supported formats: PDF, PPT, PPTX, DOC, DOCX, TXT
              </p>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button
                variant="outline"
                onClick={() => setShowCreateLesson(false)}
                disabled={creatingLesson}
              >
                Cancel
              </Button>
              <Button onClick={handleCreateLesson} disabled={creatingLesson}>
                {creatingLesson ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  'Create Lesson'
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Create Assignment Dialog */}
      <Dialog open={showCreateAssignment} onOpenChange={setShowCreateAssignment}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Create New Assignment</DialogTitle>
            <DialogDescription>
              Fill in the details to create a new assignment for your students.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="title">Assignment Title *</Label>
              <Input
                id="title"
                placeholder="Enter assignment title"
                value={assignmentForm.title}
                onChange={(e) => setAssignmentForm({ ...assignmentForm, title: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Enter a brief description of the assignment"
                value={assignmentForm.description}
                onChange={(e) => setAssignmentForm({ ...assignmentForm, description: e.target.value })}
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="instructions">Instructions</Label>
              <Textarea
                id="instructions"
                placeholder="Enter detailed instructions for the assignment"
                value={assignmentForm.instructions}
                onChange={(e) => setAssignmentForm({ ...assignmentForm, instructions: e.target.value })}
                rows={4}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="maxScore">Max Score</Label>
              <Input
                id="maxScore"
                type="number"
                placeholder="e.g., 100"
                value={assignmentForm.maxScore}
                onChange={(e) => setAssignmentForm({ ...assignmentForm, maxScore: parseInt(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dueDate">Due Date (Optional)</Label>
              <Input
                id="dueDate"
                type="datetime-local"
                value={assignmentForm.dueDate}
                onChange={(e) => setAssignmentForm({ ...assignmentForm, dueDate: e.target.value })}
              />
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="allowLate"
                checked={assignmentForm.allowLate}
                onChange={(e) => setAssignmentForm({ ...assignmentForm, allowLate: e.target.checked })}
              />
              <Label htmlFor="allowLate" className="text-sm">Allow Late Submissions</Label>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowCreateAssignment(false)}
              disabled={creatingAssignment}
            >
              Cancel
            </Button>
            <Button onClick={handleCreateAssignment} disabled={creatingAssignment}>
              {creatingAssignment ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                'Create Assignment'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Quiz Dialog */}
      <Dialog open={showCreateQuiz} onOpenChange={setShowCreateQuiz}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Create New Quiz</DialogTitle>
            <DialogDescription>
              Fill in the details to create a new quiz for your students.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="title">Quiz Title *</Label>
              <Input
                id="title"
                placeholder="Enter quiz title"
                value={quizForm.title}
                onChange={(e) => setQuizForm({ ...quizForm, title: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Enter a brief description of the quiz"
                value={quizForm.description}
                onChange={(e) => setQuizForm({ ...quizForm, description: e.target.value })}
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="instructions">Instructions</Label>
              <Textarea
                id="instructions"
                placeholder="Enter detailed instructions for the quiz"
                value={quizForm.instructions}
                onChange={(e) => setQuizForm({ ...quizForm, instructions: e.target.value })}
                rows={4}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="quizType">Quiz Type</Label>
              <Select
                value={quizForm.quizType}
                onValueChange={(value) => setQuizForm({ ...quizForm, quizType: value })}
              >
                <SelectTrigger id="quizType">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="QUIZ">Quiz</SelectItem>
                  <SelectItem value="EXAM">Exam</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="maxScore">Max Score</Label>
              <Input
                id="maxScore"
                type="number"
                placeholder="e.g., 100"
                value={quizForm.maxScore}
                onChange={(e) => setQuizForm({ ...quizForm, maxScore: parseInt(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="timeLimit">Time Limit (Minutes, Optional)</Label>
              <Input
                id="timeLimit"
                type="number"
                placeholder="e.g., 30"
                value={quizForm.timeLimit}
                onChange={(e) => setQuizForm({ ...quizForm, timeLimit: parseInt(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="deadline">Deadline (Optional)</Label>
              <Input
                id="deadline"
                type="datetime-local"
                value={quizForm.deadline}
                onChange={(e) => setQuizForm({ ...quizForm, deadline: e.target.value })}
              />
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="allowRetake"
                  checked={quizForm.allowRetake}
                  onChange={(e) => setQuizForm({ ...quizForm, allowRetake: e.target.checked })}
                />
                <Label htmlFor="allowRetake" className="text-sm">Allow Retake</Label>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="randomizeOrder"
                  checked={quizForm.randomizeOrder}
                  onChange={(e) => setQuizForm({ ...quizForm, randomizeOrder: e.target.checked })}
                />
                <Label htmlFor="randomizeOrder" className="text-sm">Randomize Question Order</Label>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowCreateQuiz(false)}
              disabled={creatingQuiz}
            >
              Cancel
            </Button>
            <Button onClick={handleCreateQuiz} disabled={creatingQuiz}>
              {creatingQuiz ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                'Create Quiz'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
