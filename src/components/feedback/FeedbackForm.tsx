'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MessageSquare, Send, Star, CheckCircle2 } from 'lucide-react';

export function FeedbackForm() {
  const [formData, setFormData] = useState({
    type: 'GENERAL',
    rating: 5,
    comments: '',
    feature: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();
      if (result.success) {
        setSubmitted(true);
        setTimeout(() => setSubmitted(false), 3000);
      }
    } catch (error) {
      console.error('Failed to submit feedback:', error);
      alert('Failed to submit feedback. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  if (submitted) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="min-h-screen flex items-center justify-center px-4"
      >
        <Card className="max-w-md">
          <CardContent className="py-12 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="h-10 w-10 text-emerald-600" />
            </div>
            <CardTitle className="text-2xl mb-2">Thank You!</CardTitle>
            <CardDescription>Your feedback has been submitted successfully.</CardDescription>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <h1 className="text-xl font-bold">System Feedback</h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl flex items-center gap-2">
                <MessageSquare className="h-6 w-6" />
                Share Your Feedback
              </CardTitle>
              <CardDescription>
                Help us improve the platform by sharing your experience
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="feedback-type">Feedback Type</Label>
                  <select
                    id="feedback-type"
                    name="type"
                    value={formData.type}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-input bg-background rounded-md"
                  >
                    <option value="GENERAL">General Feedback</option>
                    <option value="SUS">System Usability Scale (SUS)</option>
                    <option value="INTERVIEW">Interview Response</option>
                    <option value="OBSERVATION">Observation Log</option>
                    <option value="SURVEY">Survey Response</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="feedback-rating">Overall Rating</Label>
                  <div className="flex gap-2 items-center">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setFormData({ ...formData, rating: star })}
                        className="p-1 hover:scale-110 transition-transform"
                      >
                        <Star
                          className={`h-8 w-8 ${
                            star <= formData.rating ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="feedback-feature">Feature (Optional)</Label>
                  <Input
                    id="feedback-feature"
                    name="feature"
                    type="text"
                    placeholder="Which feature are you providing feedback on?"
                    value={formData.feature}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="feedback-comments">Comments</Label>
                  <Textarea
                    id="feedback-comments"
                    name="comments"
                    placeholder="Share your detailed feedback, suggestions, or experiences..."
                    value={formData.comments}
                    onChange={handleInputChange}
                    className="min-h-[150px]"
                    required
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={isSubmitting}
                  size="lg"
                >
                  {isSubmitting ? 'Submitting...' : (
                    <>
                      <Send className="h-5 w-5 mr-2" />
                      Submit Feedback
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="mt-8">
            <CardHeader>
              <CardTitle>Quick Feedback Categories</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button variant="outline" onClick={() => setFormData({ ...formData, type: 'SUS', feature: 'Usability' })}>
                  <Star className="h-4 w-4 mr-2" />
                  SUS Survey
                </Button>
                <Button variant="outline" onClick={() => setFormData({ ...formData, type: 'SURVEY', feature: 'Overall Experience' })}>
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Experience Survey
                </Button>
                <Button variant="outline" onClick={() => setFormData({ ...formData, type: 'INTERVIEW', feature: 'User Interview' })}>
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Interview Form
                </Button>
                <Button variant="outline" onClick={() => setFormData({ ...formData, type: 'OBSERVATION', feature: 'Observation Log' })}>
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Observation Log
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </div>
  );
}
