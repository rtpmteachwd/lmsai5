'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  MessageSquare,
  Send,
  RefreshCw,
  Sparkles,
  Copy,
  Check,
  Lightbulb,
  Clock,
} from 'lucide-react';

interface Suggestion {
  text: string;
  context: string;
}

export function PredictiveCommunication() {
  const [input, setInput] = useState('');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [selectedSuggestion, setSelectedSuggestion] = useState('');
  const [error, setError] = useState<string | null>(null);

  const generateSuggestions = async () => {
    if (!input.trim()) {
      setError('Please enter some text to get suggestions');
      return;
    }

    try {
      setError(null);
      setIsGenerating(true);
      
      const response = await fetch('/api/llm/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: input,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate suggestions');
      }

      const result = await response.json();
      setSuggestions(result.suggestions || []);
    } catch (err) {
      setError('Failed to generate suggestions. Please try again.');
      console.error('Prediction error:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const applySuggestion = (suggestion: Suggestion) => {
    setSelectedSuggestion(suggestion.text);
    setCopied(suggestion.text);
    setTimeout(() => setCopied(null), 2000);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(text);
    setTimeout(() => setCopied(null), 2000);
  };

  const clearAll = () => {
    setInput('');
    setSelectedSuggestion('');
    setSuggestions([]);
    setError(null);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl flex items-center gap-2">
                <MessageSquare className="h-6 w-6" />
                Predictive Communication
              </CardTitle>
              <CardDescription className="text-base mt-2">
                AI-powered word and phrase suggestions to help construct responses
              </CardDescription>
            </div>
            <Badge variant="secondary" className="text-sm">
              <Sparkles className="w-4 h-4 mr-1" />
              AI Powered
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Input Section */}
          <div className="space-y-4">
            <div>
              <label htmlFor="predict-input" className="text-sm font-medium mb-2 block">
                Start typing your message...
              </label>
              <Textarea
                id="predict-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type or paste your message here to get AI-powered suggestions..."
                className="min-h-[120px] text-base"
                aria-label="Input for predictive text"
              />
            </div>

            <div className="flex gap-3">
              <Button
                onClick={generateSuggestions}
                disabled={isGenerating || !input.trim()}
                className="flex-1"
              >
                {isGenerating ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      className="mr-2"
                    >
                      <RefreshCw className="h-5 w-5" />
                    </motion.div>
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5 mr-2" />
                    Get Suggestions
                  </>
                )}
              </Button>
              <Button
                onClick={clearAll}
                variant="outline"
              >
                Clear
              </Button>
            </div>
          </div>

          {/* Selected Suggestion */}
          <AnimatePresence>
            {selectedSuggestion && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-3"
              >
                <div className="p-4 bg-primary/10 border border-primary/20 rounded-lg space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-primary" />
                      <span className="font-medium">Selected Message</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(selectedSuggestion)}
                      className="h-8"
                    >
                      {copied === selectedSuggestion ? (
                        <>
                          <Check className="h-4 w-4 mr-1" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4 mr-1" />
                          Copy
                        </>
                      )}
                    </Button>
                  </div>
                  <p className="text-base leading-relaxed">{selectedSuggestion}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Suggestions Grid */}
          <AnimatePresence>
            {suggestions.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                <div className="flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-semibold">Suggested Responses</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {suggestions.map((suggestion, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Card className="h-full hover:shadow-md transition-shadow cursor-pointer"
                        onClick={() => applySuggestion(suggestion)}>
                        <CardContent className="p-4 space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <Badge variant="outline" className="text-xs">
                              {suggestion.context}
                            </Badge>
                          </div>
                          <p className="text-sm leading-relaxed line-clamp-3">
                            {suggestion.text}
                          </p>
                          <Button
                            size="sm"
                            variant="secondary"
                            className="w-full"
                            onClick={(e) => {
                              e.stopPropagation();
                              applySuggestion(suggestion);
                            }}
                          >
                            Use This Response
                          </Button>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>

      {/* Instructions Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">How to Use</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {[
              'Type the beginning of your message or paste what you want to say',
              'Click "Get Suggestions" to let AI predict possible completions',
              'Choose the suggestion that best matches what you want to communicate',
              'The selected text can be copied and used in chats, emails, or messages',
              'Generate new suggestions by modifying your input and clicking again',
            ].map((instruction, index) => (
              <li key={index} className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-sm font-medium">{index + 1}</span>
                </div>
                <span className="text-sm">{instruction}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
