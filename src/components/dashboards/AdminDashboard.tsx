'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Users, Settings, BarChart3, Brain, LogOut, Download, RefreshCw, UserPlus } from 'lucide-react';
import { AccessibilityToolbar } from '@/components/accessibility/AccessibilityToolbar';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface AdminDashboardProps {
  onLogout?: () => void;
}

export function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [user, setUser] = useState<any>(null);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [showAssignDialog, setShowAssignDialog] = useState(false);
  const [assignForm, setAssignForm] = useState({
    studentId: '',
    teacherId: '',
    gradeLevel: '',
    section: '',
    subject: '',
  });
  const [assigning, setAssigning] = useState(false);
  const [availableGradeLevels, setAvailableGradeLevels] = useState<string[]>([]);
  const [availableSubjects, setAvailableSubjects] = useState<string[]>([]);
  const [showParentDialog, setShowParentDialog] = useState(false);
  const [parentForm, setParentForm] = useState({ studentId: '', parentId: '' });
  const [parenting, setParenting] = useState(false);
  const [parentAssignments, setParentAssignments] = useState<any[]>([]);
  const [parents, setParents] = useState<any[]>([]);
  const [exportDialog, setExportDialog] = useState(false);
  const [exportFormat, setExportFormat] = useState('csv');

  useEffect(() => {
    const userData = localStorage.getItem('user_data');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
    if (activeTab === 'assignments') {
      fetchAssignments();
      fetchStudents();
      fetchTeachers();
    } else if (activeTab === 'parents') {
      fetchParentAssignments();
      fetchStudents();
      fetchParents();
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
    }
  };

  const fetchTeachers = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/teachers', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      setTeachers(data.teachers || []);
    } catch (error) {
      console.error('Failed to fetch teachers:', error);
    }
  };

  const loadTeacherOptions = async (teacherId: string) => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`/api/teachers?teacherId=${teacherId}`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      const teacher = data.teachers?.find((t: any) => t.id === teacherId);
      if (teacher) {
        setAvailableSubjects(teacher.subjects || []);
        setAvailableGradeLevels(teacher.gradeLevels || []);
      }
    } catch (error) {
      console.error('Failed to load teacher options:', error);
    }
  };

  const handleRefresh = async () => {
    await fetchDashboard();
    if (activeTab === 'assignments') {
      await fetchAssignments();
      await fetchStudents();
      await fetchTeachers();
    }
    alert('Dashboard refreshed!');
  };

  const handleExport = () => {
    setExportDialog(true);
  };

  const executeExport = async (format: string) => {
    try {
      const dataToExport = activeTab === 'assignments' ? assignments : dashboardData?.recentUsers || [];
      let content = '';
      let filename = '';
      let mimeType = '';

      if (format === 'csv') {
        content = exportToCSV(dataToExport);
        filename = activeTab === 'assignments' ? 'assignments.csv' : 'users.csv';
        mimeType = 'text/csv';
      } else if (format === 'txt') {
        content = exportToTXT(dataToExport);
        filename = activeTab === 'assignments' ? 'assignments.txt' : 'users.txt';
        mimeType = 'text/plain';
      } else if (format === 'json') {
        content = JSON.stringify(dataToExport, null, 2);
        filename = activeTab === 'assignments' ? 'assignments.json' : 'users.json';
        mimeType = 'application/json';
      }

      const blob = new Blob([content], { type: mimeType });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      setExportDialog(false);
      alert(`Exported to ${filename}!`);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Export failed. Please try again.');
    }
  };

  const exportToCSV = (data: any[]) => {
    if (data.length === 0) return '';

    const headers = activeTab === 'assignments'
      ? ['Student Name', 'Student Email', 'Teacher Name', 'Teacher Email', 'Subject', 'Grade Level', 'Section', 'Enrolled Date']
      : ['Name', 'Email', 'Role', 'Created At'];

    const rows = data.map((item: any) => {
      if (activeTab === 'assignments') {
        return [
          item.student?.name || '',
          item.student?.email || '',
          item.teacher?.name || '',
          item.teacher?.email || '',
          (item.teacher?.teacherProfile?.subjects as any[])?.join(', ') || '',
          item.gradeLevel || '',
          item.section || '',
          item.enrolledAt || '',
        ];
      } else {
        return [
          item.name || '',
          item.email || '',
          item.role || '',
          item.createdAt || '',
        ];
      }
    });

    const csvContent = [headers, ...rows]
      .map((row: string[]) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    return csvContent;
  };

  const exportToTXT = (data: any[]) => {
    if (data.length === 0) return '';

    const textContent = data.map((item: any, index) => {
      if (activeTab === 'assignments') {
        return `
Assignment ${index + 1}
------------------------
Student: ${item.student?.name}
Student Email: ${item.student?.email}
Teacher: ${item.teacher?.name}
Teacher Email: ${item.teacher?.email}
Subjects: ${(item.teacher?.teacherProfile?.subjects as any[])?.join(', ') || 'N/A'}
Grade Level: ${item.gradeLevel}
Section: ${item.section}
Enrolled: ${item.enrolledAt}
`;
      } else {
        return `
User ${index + 1}
------------------------
Name: ${item.name}
Email: ${item.email}
Role: ${item.role}
Created: ${item.createdAt}
`;
      }
    }).join('\n========================================\n');

    return textContent;
  };

  const fetchAssignments = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/admin/assignments', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      setAssignments(data.assignments || []);
    } catch (error) {
      console.error('Failed to fetch assignments:', error);
    }
  };

  const fetchStudents = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/users?role=STUDENT', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      setStudents(data.users || []);
    } catch (error) {
      console.error('Failed to fetch students:', error);
    }
  };

  const fetchParents = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/users?role=PARENT', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      setParents(data.users || []);
    } catch (error) {
      console.error('Failed to fetch parents:', error);
    }
  };

  const handleAssign = async () => {
    if (!assignForm.studentId || !assignForm.teacherId || !assignForm.gradeLevel || !assignForm.section) {
      alert('Please fill in all required fields');
      return;
    }

    setAssigning(true);
    try {
      const token = localStorage.getItem('auth_token');

      // Don't send subject if it's empty (means "All Subjects")
      const bodyToSend = {
        studentId: assignForm.studentId,
        teacherId: assignForm.teacherId,
        gradeLevel: assignForm.gradeLevel,
        section: assignForm.section,
      };

      // Only include subject if one is selected (not "All Subjects")
      if (assignForm.subject && assignForm.subject !== 'All') {
        (bodyToSend as any).subject = assignForm.subject;
      }

      const response = await fetch('/api/admin/assignments', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bodyToSend),
      });

      const result = await response.json();
      setShowAssignDialog(false);
      setAssignForm({
        studentId: '',
        teacherId: '',
        gradeLevel: '',
        section: '',
        subject: '',
      });

      if (result.success) {
        alert(result.message || 'Assigned successfully!');
        await fetchAssignments();
      } else {
        alert(result.error || 'Failed to assign');
      }
    } catch (error) {
      console.error('Failed to assign:', error);
      alert('Failed to assign. Please try again.');
    } finally {
      setAssigning(false);
    }
  };

  const fetchParentAssignments = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/admin/parent-assignments', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      setParentAssignments(data.assignments || []);
    } catch (error) {
      console.error('Failed to fetch parent assignments:', error);
    }
  };

  const handleParentAssign = async () => {
    if (!parentForm.studentId || !parentForm.parentId) {
      alert('Please fill in all required fields');
      return;
    }

    setParenting(true);
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/admin/parent-assignments', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(parentForm),
      });

      const result = await response.json();
      setShowParentDialog(false);
      setParentForm({ studentId: '', parentId: '' });

      if (result.success) {
        alert(result.message || 'Student assigned to parent successfully!');
        await fetchParentAssignments();
      } else {
        alert(result.error || 'Failed to assign student to parent');
      }
    } catch (error) {
      console.error('Failed to assign student to parent:', error);
      alert('Failed to assign student to parent. Please try again.');
    } finally {
      setParenting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <AccessibilityToolbar />
      <header className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center">
              <Settings className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Admin Panel</h1>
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
                <BarChart3 className="h-4 w-4" />
                Overview
              </TabsTrigger>
              <TabsTrigger value="users" className="gap-2">
                <Users className="h-4 w-4" />
                Users
              </TabsTrigger>
              <TabsTrigger value="assignments" className="gap-2">
                <UserPlus className="h-4 w-4" />
                Assignments
              </TabsTrigger>
              <TabsTrigger value="parents" className="gap-2">
                <Users className="h-4 w-4" />
                Parents
              </TabsTrigger>
              <TabsTrigger value="analytics" className="gap-2">
                <BarChart3 className="h-4 w-4" />
                Analytics
              </TabsTrigger>
              <TabsTrigger value="ai-usage" className="gap-2">
                <Brain className="h-4 w-4" />
                AI Usage
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Total Users</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-4xl font-bold text-center">{dashboardData?.users?.total || 0}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>Students</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-4xl font-bold text-center text-emerald-600">{dashboardData?.users?.students || 0}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>Teachers</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-4xl font-bold text-center text-blue-600">{dashboardData?.users?.teachers || 0}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>Total Lessons</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-4xl font-bold text-center">{dashboardData?.lessons || 0}</div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="users" className="space-y-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold">User Management</h2>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={handleRefresh}>
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Refresh
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleExport}>
                    <Download className="h-4 w-4 mr-2" />
                    Export
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {dashboardData?.recentUsers?.slice(0, 10).map((u: any, index: number) => (
                  <Card key={index}>
                    <CardContent className="py-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{u.name}</p>
                          <p className="text-sm text-muted-foreground">{u.email}</p>
                        </div>
                        <Badge>{u.role}</Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="assignments" className="space-y-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold">Teacher-Student Assignments</h2>
                <Button onClick={() => setShowAssignDialog(true)}>
                  <UserPlus className="h-4 w-4 mr-2" />
                  New Assignment
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {assignments.map((assignment: any, index: number) => (
                  <Card key={index}>
                    <CardContent className="py-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold">Student:</span>
                          <Badge variant="secondary">{assignment.student?.name}</Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="font-semibold">Teacher:</span>
                          <Badge variant="default">{assignment.teacher?.name}</Badge>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          <p><strong>Subjects:</strong> {(assignment.teacher?.teacherProfile?.subjects as any[])?.join(', ') || 'N/A'}</p>
                          <p><strong>Grade Level:</strong> {assignment.gradeLevel}</p>
                          <p><strong>Section:</strong> {assignment.section}</p>
                          <p><strong>Enrolled:</strong> {new Date(assignment.enrolledAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="parents" className="space-y-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold">Parent-Student Assignments</h2>
                <Button onClick={() => setShowParentDialog(true)}>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Assign Student to Parent
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {parentAssignments.map((assignment: any, index: number) => (
                  <Card key={index}>
                    <CardContent className="py-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold">Parent:</span>
                          <Badge variant="default">{assignment.user?.name}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{assignment.user?.email}</p>
                        <div className="mt-3">
                          <span className="font-semibold text-sm">Linked Students:</span>
                          {assignment.childIds && Array.isArray(assignment.childIds) && assignment.childIds.length > 0 ? (
                            <div className="mt-2 space-y-1">
                              {assignment.childIds.map((childId: string, idx: number) => {
                                const student = students.find((s: any) => s.id === childId);
                                return (
                                  <Badge key={idx} variant="secondary" className="mr-1">
                                    {student?.name || childId}
                                  </Badge>
                                );
                              })}
                            </div>
                          ) : (
                            <p className="text-sm text-muted-foreground mt-2">No students linked</p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {parentAssignments.length === 0 && (
                  <Card>
                    <CardContent className="py-8 text-center">
                      <p className="text-muted-foreground">No parent-student assignments found</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>

            <TabsContent value="analytics" className="space-y-6">
              <h2 className="text-2xl font-bold mb-4">School Analytics</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Pending Interventions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-4xl font-bold text-center text-orange-600">
                      {dashboardData?.pendingInterventions || 0}
                    </div>
                    <p className="text-sm text-muted-foreground text-center mt-2">Requiring attention</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>Total AI Usage</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-4xl font-bold text-center">{dashboardData?.aiUsage?.length || 0}</div>
                    <p className="text-sm text-muted-foreground text-center mt-2">API calls this month</p>
                  </CardContent>
                </Card>
              </div>

              <h3 className="text-xl font-semibold mt-8 mb-4">SDG 4 Alignment</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardContent className="py-4 text-center">
                    <div className="text-3xl font-bold text-emerald-600">{dashboardData?.inclusiveAccess || 85}%</div>
                    <p className="text-sm text-muted-foreground mt-2">Inclusive Access</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="py-4 text-center">
                    <div className="text-3xl font-bold text-blue-600">{dashboardData?.qualityEducation || 92}%</div>
                    <p className="text-sm text-muted-foreground mt-2">Quality Education</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="py-4 text-center">
                    <div className="text-3xl font-bold text-purple-600">{dashboardData?.lifelongLearning || 78}%</div>
                    <p className="text-sm text-muted-foreground mt-2">Lifelong Learning</p>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="ai-usage" className="space-y-6">
              <h2 className="text-2xl font-bold mb-4">AI Feature Usage</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Speech-to-Text</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-4xl font-bold text-center">
                      {dashboardData?.aiUsage?.filter((u: any) => u.featureType === 'ASR').length || 0}
                    </div>
                    <p className="text-sm text-muted-foreground text-center mt-2">Transcriptions</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>Text-to-Speech</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-4xl font-bold text-center">
                      {dashboardData?.aiUsage?.filter((u: any) => u.featureType === 'TTS').length || 0}
                    </div>
                    <p className="text-sm text-muted-foreground text-center mt-2">Generations</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>Predictive AI</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-4xl font-bold text-center">
                      {dashboardData?.aiUsage?.filter((u: any) => u.featureType === 'LLM').length || 0}
                    </div>
                    <p className="text-sm text-muted-foreground text-center mt-2">Predictions</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>Sign Language</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-4xl font-bold text-center">
                      {dashboardData?.aiUsage?.filter((u: any) => u.featureType === 'VLM').length || 0}
                    </div>
                    <p className="text-sm text-muted-foreground text-center mt-2">Recognitions</p>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </motion.div>
      </main>

      {/* Assignment Dialog */}
      <Dialog open={showAssignDialog} onOpenChange={setShowAssignDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Assign Teacher to Student</DialogTitle>
            <DialogDescription>
              Select a student and teacher to create an assignment with grade level and subject
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="student">Student *</Label>
              <Select
                value={assignForm.studentId}
                onValueChange={(value) => {
                  const selectedStudent = students.find((s: any) => s.id === value);
                  setAssignForm({
                    ...assignForm,
                    studentId: value,
                    gradeLevel: selectedStudent?.studentProfile?.gradeLevel || '',
                    section: selectedStudent?.studentProfile?.section || '',
                  });
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a student" />
                </SelectTrigger>
                <SelectContent>
                  {students.map((student: any) => (
                    <SelectItem key={student.id} value={student.id}>
                      {student.name} ({student.studentProfile?.gradeLevel || 'No grade'} - {student.studentProfile?.section || 'No section'})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="teacher">Teacher *</Label>
              <Select
                value={assignForm.teacherId}
                onValueChange={(value) => {
                  setAssignForm({
                    ...assignForm,
                    teacherId: value,
                    subject: 'All', // Reset to "All Subjects"
                    gradeLevel: '',
                  });
                  loadTeacherOptions(value);
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a teacher" />
                </SelectTrigger>
                <SelectContent>
                  {teachers.map((teacher: any) => (
                    <SelectItem key={teacher.id} value={teacher.id}>
                      {teacher.name} - {teacher.subjects?.join(', ') || 'All Subjects'}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="subject">Subject (Optional)</Label>
              <Select
                value={assignForm.subject}
                onValueChange={(value) => setAssignForm({ ...assignForm, subject: value })}
                disabled={!assignForm.teacherId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Subjects" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Subjects</SelectItem>
                  {availableSubjects.map((subject) => (
                    <SelectItem key={subject} value={subject}>
                      {subject}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="gradeLevel">Grade Level *</Label>
              <Select
                value={assignForm.gradeLevel}
                onValueChange={(value) => setAssignForm({ ...assignForm, gradeLevel: value, section: '' })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select grade level" />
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
                  <SelectItem value="Elementary">Elementary</SelectItem>
                  <SelectItem value="Middle School">Middle School</SelectItem>
                  <SelectItem value="High School">High School</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="section">Section *</Label>
              <Input
                id="section"
                placeholder="e.g., 1-A, 2-B"
                value={assignForm.section}
                onChange={(e) => setAssignForm({ ...assignForm, section: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAssignDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleAssign} disabled={assigning}>
              {assigning ? 'Assigning...' : 'Assign'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Parent Assignment Dialog */}
      <Dialog open={showParentDialog} onOpenChange={setShowParentDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Assign Student to Parent</DialogTitle>
            <DialogDescription>
              Select a student and parent to create a parent-student link
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="student">Student *</Label>
              <Select
                value={parentForm.studentId}
                onValueChange={(value) => setParentForm({ ...parentForm, studentId: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a student" />
                </SelectTrigger>
                <SelectContent>
                  {students.map((student: any) => (
                    <SelectItem key={student.id} value={student.id}>
                      {student.name} ({student.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="parent">Parent *</Label>
              <Select
                value={parentForm.parentId}
                onValueChange={(value) => setParentForm({ ...parentForm, parentId: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a parent" />
                </SelectTrigger>
                <SelectContent>
                  {parents.map((parent: any) => (
                    <SelectItem key={parent.id} value={parent.id}>
                      {parent.name} ({parent.email})
                    </SelectItem>
                  ))}
                  {parents.length === 0 && (
                    <p className="text-sm text-muted-foreground px-2 py-1">No parents found</p>
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowParentDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleParentAssign} disabled={parenting}>
              {parenting ? 'Assigning...' : 'Assign'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Export Dialog */}
      <Dialog open={exportDialog} onOpenChange={setExportDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Export Data</DialogTitle>
            <DialogDescription>
              Select export format for {activeTab === 'assignments' ? 'assignments' : 'users'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid grid-cols-3 gap-4">
              <Button
                variant="outline"
                onClick={() => executeExport('csv')}
                className="h-24 flex flex-col gap-2"
              >
                <span className="text-2xl">📊</span>
                <span className="font-medium">CSV</span>
              </Button>
              <Button
                variant="outline"
                onClick={() => executeExport('txt')}
                className="h-24 flex flex-col gap-2"
              >
                <span className="text-2xl">📄</span>
                <span className="font-medium">TXT</span>
              </Button>
              <Button
                variant="outline"
                onClick={() => executeExport('json')}
                className="h-24 flex flex-col gap-2"
              >
                <span className="text-2xl">{'{'}</span>
                <span className="font-medium">JSON</span>
              </Button>
            </div>
            <p className="text-sm text-muted-foreground text-center mt-4">
              CSV can be opened in Excel. TXT is plain text format. JSON is for data export.
            </p>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setExportDialog(false)}>
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );

}
