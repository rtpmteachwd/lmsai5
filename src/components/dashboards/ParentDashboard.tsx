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
import { Users, Award, MessageSquare, LogOut, TrendingUp, Loader2, UserPlus, X } from 'lucide-react';
import { AccessibilityToolbar } from '@/components/accessibility/AccessibilityToolbar';

interface ParentDashboardProps {
  onLogout?: () => void;
}

export function ParentDashboard({ onLogout }: ParentDashboardProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [user, setUser] = useState<any>(null);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showChildrenDialog, setShowChildrenDialog] = useState(false);
  const [children, setChildren] = useState<any[]>([]);
  const [childEmail, setChildEmail] = useState('');
  const [linkingChild, setLinkingChild] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem('user_data');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
    fetchChildren();
  }, []);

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

  const fetchChildren = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/parents/children', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      setChildren(data.children || []);
    } catch (error) {
      console.error('Failed to fetch children:', error);
    }
  };

  const handleLinkChild = async () => {
    if (!childEmail) {
      alert('Please enter child email');
      return;
    }

    setLinkingChild(true);
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/parents/children', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ childEmail }),
      });

      const result = await response.json();
      if (result.success) {
        alert(result.message || 'Child linked successfully!');
        setChildEmail('');
        await fetchChildren();
        await fetchDashboard();
      } else {
        alert(result.error || 'Failed to link child');
      }
    } catch (error) {
      console.error('Failed to link child:', error);
      alert('Failed to link child. Please try again.');
    } finally {
      setLinkingChild(false);
    }
  };

  const handleUnlinkChild = async (childId: string) => {
    if (!confirm('Are you sure you want to unlink this child?')) {
      return;
    }

    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`/api/parents/children?childId=${childId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      const result = await response.json();
      if (result.success) {
        alert(result.message || 'Child unlinked successfully!');
        await fetchChildren();
        await fetchDashboard();
      } else {
        alert(result.error || 'Failed to unlink child');
      }
    } catch (error) {
      console.error('Failed to unlink child:', error);
      alert('Failed to unlink child. Please try again.');
    }
  };

  // Calculate real statistics from dashboard data
  const childrenProgress = dashboardData?.childrenProgress || [];
  const childrenSubmissions = dashboardData?.childrenSubmissions || [];

  const totalLessons = childrenProgress.length || 0;
  const completedLessons = childrenProgress.filter((p: any) => p.completed).length || 0;
  const averageScore = completedLessons > 0
    ? Math.round(
        childrenProgress
          .filter((p: any) => p.completed && p.score)
          .reduce((sum: number, p: any) => sum + p.score, 0) / completedLessons
      )
    : 0;

  return (
    <div className="min-h-screen bg-background">
      <AccessibilityToolbar />
      <header className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center">
              <Users className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Parent Portal</h1>
              <p className="text-xs text-muted-foreground">Welcome, {user?.name}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setShowChildrenDialog(true)}>
              <UserPlus className="h-4 w-4 mr-2" />
              Manage Children
            </Button>
            <Button variant="outline" size="sm" onClick={onLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          {loading ? (
            <div className="text-center py-12">
              <Loader2 className="h-8 w-8 animate-spin mx-auto" />
              <p className="text-muted-foreground mt-2">Loading...</p>
            </div>
          ) : (
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-3 mb-8">
                <TabsTrigger value="overview" className="gap-2">
                  <TrendingUp className="h-4 w-4" />
                  Overview
                </TabsTrigger>
                <TabsTrigger value="progress" className="gap-2">
                  <Award className="h-4 w-4" />
                  Progress
                </TabsTrigger>
                <TabsTrigger value="assignments" className="gap-2">
                  <MessageSquare className="h-4 w-4" />
                  Assignments
                </TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
                <h2 className="text-2xl font-bold mb-4">Child's Learning Overview</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Total Lessons</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-4xl font-bold text-center">{totalLessons}</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle>Average Score</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-4xl font-bold text-center text-primary">{averageScore}%</div>
                      <p className="text-sm text-muted-foreground mt-2">Across all completed lessons</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle>Completed</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-4xl font-bold text-center text-emerald-600">{completedLessons}</div>
                      <p className="text-sm text-muted-foreground mt-2">Lessons completed</p>
                    </CardContent>
                  </Card>
                </div>

                <h3 className="text-xl font-semibold mt-8 mb-4">Recent Learning Activity</h3>
                {childrenProgress.length > 0 ? (
                  <div className="space-y-4">
                    {childrenProgress.slice(0, 4).map((item: any, index: number) => (
                      <Card key={item.id || index}>
                        <CardContent className="py-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <p className="font-semibold">{item.lesson?.title || 'Untitled Lesson'}</p>
                              <p className="text-sm text-muted-foreground line-clamp-1">
                                {item.lesson?.description || 'No description'}
                              </p>
                              <p className="text-xs text-muted-foreground mt-1">
                                Score: {item.score ? `${Math.round(item.score)}%` : 'N/A'}
                              </p>
                            </div>
                            <Badge variant={item.completed ? 'default' : 'secondary'}>
                              {item.completed ? 'Completed' : 'In Progress'}
                            </Badge>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Card>
                    <CardContent className="py-8 text-center">
                      <p className="text-muted-foreground">No learning activity recorded yet.</p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="progress" className="space-y-6">
                <h2 className="text-2xl font-bold mb-4">Learning Progress</h2>
                <div className="space-y-4">
                  {childrenProgress.length > 0 ? (
                    childrenProgress.slice(0, 6).map((item: any, index: number) => (
                      <Card key={item.id || index}>
                        <CardHeader>
                          <CardTitle className="line-clamp-1">{item.lesson?.title}</CardTitle>
                          <CardDescription className="line-clamp-2">{item.lesson?.description}</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">Completion Status</span>
                            <Badge variant={item.completed ? 'default' : 'secondary'}>
                              {item.completed ? 'Completed' : 'In Progress'}
                            </Badge>
                          </div>
                          {item.score && (
                            <>
                              <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">Score</span>
                                <span className="font-bold">{Math.round(item.score)}%</span>
                              </div>
                              <Progress value={item.score} className="h-2" />
                            </>
                          )}
                          <div className="text-sm text-muted-foreground">
                            Time Spent: {Math.round((item.timeSpent || 0) / 60)} minutes
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  ) : (
                    <Card>
                      <CardContent className="py-8 text-center">
                        <p className="text-muted-foreground">No progress recorded yet.</p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="assignments" className="space-y-6">
                <h2 className="text-2xl font-bold mb-4">Recent Assignments</h2>
                <div className="space-y-4">
                  {childrenSubmissions.length > 0 ? (
                    childrenSubmissions.slice(0, 8).map((item: any, index: number) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <Card>
                          <CardContent className="py-4">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <p className="font-semibold">{item.assignment?.title}</p>
                                <p className="text-sm text-muted-foreground">
                                  Submitted by: {item.student?.name}
                                </p>
                              </div>
                              <Badge variant="secondary">
                                {item.assignment?.maxScore} pts
                              </Badge>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))
                  ) : (
                    <Card>
                      <CardContent className="py-8 text-center">
                        <p className="text-muted-foreground">No submissions found.</p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          )}
        </motion.div>
      </main>

      {/* Manage Children Dialog */}
      <Dialog open={showChildrenDialog} onOpenChange={setShowChildrenDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Manage Children</DialogTitle>
            <DialogDescription>
              Link your account to your children's student accounts to monitor their progress
            </DialogDescription>
          </DialogHeader>

          {/* Current Children */}
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Linked Children</Label>
              {children.length > 0 ? (
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {children.map((child: any) => (
                    <div key={child.id} className="flex items-center justify-between p-3 border rounded-md">
                      <div>
                        <p className="font-medium">{child.name}</p>
                        <p className="text-sm text-muted-foreground">{child.email}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleUnlinkChild(child.id)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No children linked yet.</p>
              )}
            </div>

            {/* Link New Child */}
            <div className="space-y-2">
              <Label htmlFor="childEmail">Link New Child</Label>
              <div className="flex gap-2">
                <Input
                  id="childEmail"
                  type="email"
                  placeholder="Enter child's email address"
                  value={childEmail}
                  onChange={(e) => setChildEmail(e.target.value)}
                />
                <Button onClick={handleLinkChild} disabled={linkingChild}>
                  {linkingChild ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Linking...
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-4 w-4 mr-2" />
                      Link
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowChildrenDialog(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
