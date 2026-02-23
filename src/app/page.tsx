'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { AccessibilityToolbar } from '@/components/accessibility/AccessibilityToolbar';
import { useAccessibilityStore } from '@/lib/store/accessibility';
import { AuthDialog } from '@/components/auth/AuthDialog';
import { StudentDashboard } from '@/components/dashboards/StudentDashboard';
import { TeacherDashboard } from '@/components/dashboards/TeacherDashboard';
import { AdminDashboard } from '@/components/dashboards/AdminDashboard';
import { ParentDashboard } from '@/components/dashboards/ParentDashboard';
import {
  GraduationCap,
  Mic,
  Volume2,
  MessageSquare,
  Hand,
  Users,
  BarChart3,
  Settings,
  Sparkles,
  ArrowRight,
  BookOpen,
  Target,
  MessageCircle,
  Accessibility,
  Smartphone,
  Globe,
  LogOut,
} from 'lucide-react';

type UserRole = 'student' | 'teacher' | 'admin' | 'parent' | null;

export default function Home() {
  const { textSize } = useAccessibilityStore();
  const [selectedRole, setSelectedRole] = useState<UserRole>(null);
  const [showAuthDialog, setShowAuthDialog] = useState(false);
  const [authDialogRole, setAuthDialogRole] = useState<UserRole>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUserRole, setCurrentUserRole] = useState<UserRole>(null);
  const [view, setView] = useState<'home' | 'dashboard'>('home');

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setAuthDialogRole(role);
    setShowAuthDialog(true);
  };

  const handleAuthSuccess = (role: UserRole) => {
    setIsAuthenticated(true);
    setCurrentUserRole(role);
    setShowAuthDialog(false);
    setView('dashboard');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentUserRole(null);
    setView('home');
    setSelectedRole(null);
  };

  const renderDashboard = () => {
    switch (currentUserRole) {
      case 'student':
        return <StudentDashboard onLogout={handleLogout} />;
      case 'teacher':
        return <TeacherDashboard onLogout={handleLogout} />;
      case 'admin':
        return <AdminDashboard onLogout={handleLogout} />;
      case 'parent':
        return <ParentDashboard onLogout={handleLogout} />;
      default:
        return null;
    }
  };

  const features = [
    {
      icon: Mic,
      title: 'Speech-to-Text',
      description: 'Real-time transcription of spoken instructions for hearing-impaired students',
      color: 'bg-emerald-500',
    },
    {
      icon: Volume2,
      title: 'Text-to-Speech',
      description: 'Converts on-screen text into spoken audio for visually impaired students',
      color: 'bg-blue-500',
    },
    {
      icon: MessageSquare,
      title: 'Predictive Communication',
      description: 'AI-powered word suggestions to help speech-impaired students construct responses',
      color: 'bg-purple-500',
    },
    {
      icon: Hand,
      title: 'Sign Language Recognition',
      description: 'Detects and translates sign language gestures into text or speech',
      color: 'bg-orange-500',
    },
  ];

  const lmsFeatures = [
    {
      icon: GraduationCap,
      title: 'Student Dashboard',
      description: 'Personalized access to lessons, materials, assignments, and AI-adapted content',
      color: 'bg-emerald-600',
    },
    {
      icon: Users,
      title: 'Teacher Panel',
      description: 'Tools for lesson delivery, content uploads, student tracking, and AI insights',
      color: 'bg-blue-600',
    },
    {
      icon: Settings,
      title: 'Admin Panel',
      description: 'Controls for user accounts, school-wide analytics, and SPED program monitoring',
      color: 'bg-purple-600',
    },
  ];

  const analyticsFeatures = [
    {
      icon: BarChart3,
      title: 'Student Performance Analytics',
      description: 'Tracks learning progress, participation, and engagement metrics',
      color: 'bg-emerald-600',
    },
    {
      icon: Target,
      title: 'AI-Driven Teacher Insights',
      description: 'Recommends support strategies or remedial tasks based on individual performance',
      color: 'bg-blue-600',
    },
    {
      icon: MessageCircle,
      title: 'Administrator Dashboards',
      description: 'Visual analytics and reports for decision-making and program alignment',
      color: 'bg-purple-600',
    },
  ];

  const roles = [
    {
      id: 'student',
      icon: GraduationCap,
      title: 'Student',
      description: 'Access lessons, materials, and AI-powered assistive tools',
      color: 'from-emerald-500 to-teal-600',
      features: ['Personal Dashboard', 'AI Learning Assistant', 'Interactive Lessons', 'Progress Tracking'],
    },
    {
      id: 'teacher',
      icon: Users,
      title: 'Teacher',
      description: 'Deliver lessons, track students, and get AI-powered insights',
      color: 'from-blue-500 to-indigo-600',
      features: ['Lesson Management', 'Student Analytics', 'AI Insights', 'Intervention Tools'],
    },
    {
      id: 'admin',
      icon: Settings,
      title: 'Administrator',
      description: 'Manage users, monitor programs, and analyze school-wide data',
      color: 'from-purple-500 to-pink-600',
      features: ['User Management', 'School Analytics', 'Program Monitoring', 'System Settings'],
    },
    {
      id: 'parent',
      icon: MessageCircle,
      title: 'Parent',
      description: 'Monitor your child\'s progress and communicate with teachers',
      color: 'from-orange-500 to-red-600',
      features: ['Child Progress', 'Assignments', 'Teacher Communication', 'Performance Reports'],
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Accessibility Toolbar */}
      <AccessibilityToolbar />

      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
              <GraduationCap className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold">InclusiveEdu</h1>
              <p className="text-xs text-muted-foreground">AI-Powered Learning Platform</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Accessibility />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <AnimatePresence mode="wait">
          {view === 'home' ? (
            <motion.div
              key="home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              {/* Hero Section */}
              <section className="py-20 px-4">
          <div className="container mx-auto max-w-6xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-center space-y-6"
            >
              <Badge variant="secondary" className="px-4 py-2 text-sm">
                <Sparkles className="w-4 h-4 mr-2" />
                Aligned with DepEd & SDG 4 Standards
              </Badge>
              <h1 className={`text-5xl md:text-6xl font-bold bg-gradient-to-r from-emerald-600 via-blue-600 to-purple-600 bg-clip-text text-transparent`}>
                Inclusive Education<br />for Every Learner
              </h1>
              <p className={`text-xl text-muted-foreground max-w-3xl mx-auto`}>
                An AI-powered learning platform designed to support students with disabilities, 
                teachers, parents, and administrators with comprehensive assistive features and analytics.
              </p>
              <div className="flex gap-4 justify-center pt-4">
                <Button size="lg" className="text-lg px-8 py-6" onClick={() => {
                  document.getElementById('role-selection')?.scrollIntoView({ behavior: 'smooth' });
                }}>
                  <GraduationCap className="w-5 h-5 mr-2" />
                  Get Started
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
                <Button size="lg" variant="outline" className="text-lg px-8 py-6">
                  Learn More
                </Button>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Role Selection */}
        <section id="role-selection" className="py-16 px-4 bg-muted/30">
          <div className="container mx-auto max-w-6xl">
            <div className="text-center mb-12">
              <h2 className={`text-4xl font-bold mb-4`}>Select Your Role</h2>
              <p className={`text-lg text-muted-foreground`}>
                Choose your role to access personalized features and tools
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {roles.map((role, index) => (
                <motion.div
                  key={role.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-primary/50">
                    <CardHeader>
                      <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${role.color} flex items-center justify-center mb-4`}>
                        <role.icon className="h-8 w-8 text-white" />
                      </div>
                      <CardTitle className="text-xl">{role.title}</CardTitle>
                      <CardDescription className={`text-base`}>
                        {role.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {role.features.map((feature, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                            <span className="text-sm">{feature}</span>
                          </li>
                        ))}
                      </ul>
                      <Button
                        className="w-full mt-6"
                        onClick={() => handleRoleSelect(role.id as UserRole)}
                      >
                        Access as {role.title}
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* AI Features */}
        <section className="py-16 px-4">
          <div className="container mx-auto max-w-6xl">
            <div className="text-center mb-12">
              <Badge className="mb-4 px-4 py-2">
                <Sparkles className="w-4 h-4 mr-2" />
                AI-Powered
              </Badge>
              <h2 className={`text-4xl font-bold mb-4`}>Core Assistive Features</h2>
              <p className={`text-lg text-muted-foreground max-w-3xl mx-auto`}>
                Our platform leverages cutting-edge AI technology to provide comprehensive 
                accessibility support for students with different learning needs
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {features.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <Card className="h-full hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className={`w-12 h-12 rounded-lg ${feature.color} flex items-center justify-center mb-4`}>
                        <feature.icon className="h-6 w-6 text-white" />
                      </div>
                      <CardTitle className="text-2xl">{feature.title}</CardTitle>
                      <CardDescription className={`text-base`}>
                        {feature.description}
                      </CardDescription>
                    </CardHeader>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* LMS & Analytics Tabs */}
        <section className="py-16 px-4 bg-muted/30">
          <div className="container mx-auto max-w-6xl">
            <div className="text-center mb-12">
              <h2 className={`text-4xl font-bold mb-4`}>Platform Features</h2>
              <p className={`text-lg text-muted-foreground max-w-3xl mx-auto`}>
                Comprehensive tools for students, teachers, and administrators
              </p>
            </div>
            <Tabs defaultValue="lms" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-8">
                <TabsTrigger value="lms" className="text-lg py-3">
                  <BookOpen className="w-5 h-5 mr-2" />
                  Learning Management
                </TabsTrigger>
                <TabsTrigger value="analytics" className="text-lg py-3">
                  <BarChart3 className="w-5 h-5 mr-2" />
                  Analytics & Insights
                </TabsTrigger>
              </TabsList>
              <TabsContent value="lms" className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {lmsFeatures.map((feature, index) => (
                    <Card key={feature.title} className="h-full hover:shadow-md transition-shadow">
                      <CardHeader>
                        <div className={`w-12 h-12 rounded-lg ${feature.color} flex items-center justify-center mb-4`}>
                          <feature.icon className="h-6 w-6 text-white" />
                        </div>
                        <CardTitle>{feature.title}</CardTitle>
                        <CardDescription>{feature.description}</CardDescription>
                      </CardHeader>
                    </Card>
                  ))}
                </div>
              </TabsContent>
              <TabsContent value="analytics" className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {analyticsFeatures.map((feature, index) => (
                    <Card key={feature.title} className="h-full hover:shadow-md transition-shadow">
                      <CardHeader>
                        <div className={`w-12 h-12 rounded-lg ${feature.color} flex items-center justify-center mb-4`}>
                          <feature.icon className="h-6 w-6 text-white" />
                        </div>
                        <CardTitle>{feature.title}</CardTitle>
                        <CardDescription>{feature.description}</CardDescription>
                      </CardHeader>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </section>

        {/* Communication & Accessibility */}
        <section className="py-16 px-4">
          <div className="container mx-auto max-w-6xl">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
              >
                <Card className="h-full">
                  <CardHeader>
                    <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center mb-4">
                      <Accessibility className="h-6 w-6 text-white" />
                    </div>
                    <CardTitle className="text-2xl mb-2">Communication & Accessibility</CardTitle>
                    <CardDescription className={`text-base`}>
                      Features designed to enhance communication and accessibility for all users
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3">
                      {[
                        'Assistive UI/UX with high-contrast modes',
                        'Resizable text for better readability',
                        'Keyboard-friendly navigation',
                        'Screen reader compatibility',
                        'Real-time parent engagement module',
                      ].map((item, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <ArrowRight className="w-3 h-3 text-primary" />
                          </div>
                          <span className="text-sm">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
              >
                <Card className="h-full">
                  <CardHeader>
                    <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center mb-4">
                      <Globe className="h-6 w-6 text-white" />
                    </div>
                    <CardTitle className="text-2xl mb-2">Technical Excellence</CardTitle>
                    <CardDescription className={`text-base`}>
                      Built with modern technologies and best practices for scalability
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3">
                      {[
                        'Adaptive Learning Engine (ZPD-Aligned)',
                        'Localized for Filipino accents',
                        'Limited offline access capability',
                        'Pre-trained AI models',
                        'Scalable framework for school-wide deployment',
                      ].map((item, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <ArrowRight className="w-3 h-3 text-primary" />
                          </div>
                          <span className="text-sm">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 px-4 bg-gradient-to-br from-emerald-50 via-blue-50 to-purple-50 dark:from-emerald-950/20 dark:via-blue-950/20 dark:to-purple-950/20">
          <div className="container mx-auto max-w-4xl text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="space-y-6"
            >
              <Badge className="px-4 py-2 text-sm">
                <Sparkles className="w-4 h-4 mr-2" />
                Start Your Journey
              </Badge>
              <h2 className={`text-4xl font-bold`}>Ready to Transform Inclusive Education?</h2>
              <p className={`text-xl text-muted-foreground`}>
                Join us in creating an accessible, inclusive learning environment for every student.
              </p>
              <div className="flex gap-4 justify-center pt-4">
                <Button size="lg" className="text-lg px-8 py-6">
                  <GraduationCap className="w-5 h-5 mr-2" />
                  Get Started Now
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
                <Button size="lg" variant="outline" className="text-lg px-8 py-6">
                  <MessageCircle className="w-5 h-5 mr-2" />
                  Contact Us
                </Button>
              </div>
            </motion.div>
          </div>
        </section>
            </motion.div>
          ) : (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              {renderDashboard()}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="border-t bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                <GraduationCap className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="font-semibold">InclusiveEdu</p>
                <p className="text-xs text-muted-foreground">AI-Powered Learning Platform</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2025 InclusiveEdu. Aligned with DepEd & SDG 4 Standards.
            </p>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Smartphone className="w-4 h-4" />
              <span>Desktop Focused</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Auth Dialog */}
      <AuthDialog
        open={showAuthDialog}
        onOpenChange={setShowAuthDialog}
        preSelectedRole={authDialogRole}
        onSuccess={handleAuthSuccess}
      />
    </div>
  );
}
