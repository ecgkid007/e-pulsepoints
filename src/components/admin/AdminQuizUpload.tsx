/**
 * Admin Quiz Upload Component
 * 
 * Interface for admins to create and manage quiz questions for each reel series.
 * Quizzes are shown after every 3 reels in the feed.
 */

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/components/ui/use-toast';
import { Brain, Plus, Trash2, Check, X, Sparkles, Image as ImageIcon, Save, Loader2 } from 'lucide-react';
import { REEL_SERIES } from '@/types/reels';
import { DEFAULT_QUIZ_XP, QUIZ_DIFFICULTIES } from '@/types/reelQuiz';
import { createQuiz, getAllQuizzesForSeries, clearQuizCache } from '@/services/reelQuizService';
import { ReelQuiz } from '@/types/reelQuiz';

export default function AdminQuizUpload() {
  const [selectedSeries, setSelectedSeries] = useState(REEL_SERIES[0].id);
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '', '', '']);
  const [correctAnswer, setCorrectAnswer] = useState(0);
  const [explanation, setExplanation] = useState('');
  const [xpReward, setXpReward] = useState(DEFAULT_QUIZ_XP);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('easy');
  const [imageUrl, setImageUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  
  const [existingQuizzes, setExistingQuizzes] = useState<ReelQuiz[]>([]);
  const [isLoadingQuizzes, setIsLoadingQuizzes] = useState(false);

  // Load existing quizzes for selected series
  useEffect(() => {
    loadQuizzes();
  }, [selectedSeries]);

  const loadQuizzes = async () => {
    setIsLoadingQuizzes(true);
    try {
      const quizzes = await getAllQuizzesForSeries(selectedSeries);
      setExistingQuizzes(quizzes);
      console.log(`✅ Loaded ${quizzes.length} quiz(zes) for ${selectedSeries}`);
    } catch (error) {
      console.error('Error loading quizzes:', error);
      toast({
        title: 'Error',
        description: 'Failed to load existing quizzes',
        variant: 'destructive',
      });
    } finally {
      setIsLoadingQuizzes(false);
    }
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const handleSubmit = async () => {
    // Validation
    if (!question.trim()) {
      toast({
        title: 'Validation Error',
        description: 'Please enter a question',
        variant: 'destructive',
      });
      return;
    }

    if (options.some(opt => !opt.trim())) {
      toast({
        title: 'Validation Error',
        description: 'Please fill in all 4 options',
        variant: 'destructive',
      });
      return;
    }

    if (!explanation.trim()) {
      toast({
        title: 'Validation Error',
        description: 'Please enter an explanation',
        variant: 'destructive',
      });
      return;
    }

    setIsUploading(true);

    try {
      const quizData = {
        series: selectedSeries,
        question: question.trim(),
        options: options.map(opt => opt.trim()),
        correctAnswer,
        explanation: explanation.trim(),
        xpReward,
        difficulty,
        imageUrl: imageUrl.trim() || undefined,
        order: existingQuizzes.length + 1, // Increment order
      };

      const quizId = await createQuiz(quizData);
      
      console.log(`✅ Quiz created: ${quizId}`);

      toast({
        title: 'Quiz Created!',
        description: `Successfully added quiz to ${selectedSeries}`,
      });

      // Reset form
      setQuestion('');
      setOptions(['', '', '', '']);
      setCorrectAnswer(0);
      setExplanation('');
      setImageUrl('');
      setXpReward(DEFAULT_QUIZ_XP);
      setDifficulty('easy');

      // Reload quizzes
      await loadQuizzes();

    } catch (error) {
      console.error('Error creating quiz:', error);
      toast({
        title: 'Error',
        description: 'Failed to create quiz',
        variant: 'destructive',
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleClearCache = () => {
    clearQuizCache(selectedSeries);
    toast({
      title: 'Cache Cleared',
      description: `Quiz cache cleared for ${selectedSeries}`,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-black text-white p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Brain className="w-10 h-10 text-purple-400" />
            <div>
              <h1 className="text-3xl md:text-4xl font-black">Quiz Manager</h1>
              <p className="text-gray-400">Create interactive quizzes for reel series</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 px-4 py-2 bg-blue-500/20 border border-blue-400/50 rounded-lg">
            <Sparkles className="w-5 h-5 text-blue-400" />
            <span className="text-sm">Quizzes appear after every 3 reels to reinforce learning</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Create Quiz Form */}
          <div className="lg:col-span-2">
            <Card className="bg-white/5 backdrop-blur-xl border-white/10">
              <CardHeader>
                <CardTitle className="text-white">Create New Quiz</CardTitle>
                <CardDescription className="text-gray-400">
                  Add a quiz question for the selected series
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Series Selector */}
                <div className="space-y-2">
                  <Label htmlFor="series">Series</Label>
                  <Select value={selectedSeries} onValueChange={setSelectedSeries}>
                    <SelectTrigger className="bg-white/5 border-white/10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {REEL_SERIES.map(series => (
                        <SelectItem key={series.id} value={series.id}>
                          {series.emoji} {series.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Question */}
                <div className="space-y-2">
                  <Label htmlFor="question">Question</Label>
                  <Textarea
                    id="question"
                    placeholder="Enter your quiz question..."
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    className="bg-white/5 border-white/10 min-h-[100px]"
                  />
                </div>

                {/* Options */}
                <div className="space-y-3">
                  <Label>Answer Options (Select correct answer)</Label>
                  {options.map((option, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setCorrectAnswer(index)}
                        className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                          correctAnswer === index
                            ? 'bg-green-500 border-green-400 shadow-lg shadow-green-500/50'
                            : 'bg-white/5 border-white/20 hover:border-white/40'
                        }`}
                      >
                        {correctAnswer === index ? (
                          <Check className="w-5 h-5 text-white" />
                        ) : (
                          <span className="text-white/50 font-bold">{String.fromCharCode(65 + index)}</span>
                        )}
                      </button>
                      <Input
                        placeholder={`Option ${String.fromCharCode(65 + index)}`}
                        value={option}
                        onChange={(e) => handleOptionChange(index, e.target.value)}
                        className="bg-white/5 border-white/10"
                      />
                    </div>
                  ))}
                </div>

                {/* Explanation */}
                <div className="space-y-2">
                  <Label htmlFor="explanation">Explanation</Label>
                  <Textarea
                    id="explanation"
                    placeholder="Explain why this is the correct answer..."
                    value={explanation}
                    onChange={(e) => setExplanation(e.target.value)}
                    className="bg-white/5 border-white/10 min-h-[100px]"
                  />
                </div>

                {/* Settings Row */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Difficulty */}
                  <div className="space-y-2">
                    <Label htmlFor="difficulty">Difficulty</Label>
                    <Select value={difficulty} onValueChange={(value: any) => setDifficulty(value)}>
                      <SelectTrigger className="bg-white/5 border-white/10">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {QUIZ_DIFFICULTIES.map(diff => (
                          <SelectItem key={diff} value={diff}>
                            {diff.charAt(0).toUpperCase() + diff.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* XP Reward */}
                  <div className="space-y-2">
                    <Label htmlFor="xp">XP Reward</Label>
                    <Input
                      id="xp"
                      type="number"
                      min="10"
                      max="200"
                      step="10"
                      value={xpReward}
                      onChange={(e) => setXpReward(parseInt(e.target.value) || DEFAULT_QUIZ_XP)}
                      className="bg-white/5 border-white/10"
                    />
                  </div>

                  {/* Order (Auto) */}
                  <div className="space-y-2">
                    <Label>Order</Label>
                    <div className="h-10 px-3 rounded-md bg-white/5 border border-white/10 flex items-center text-gray-400">
                      Auto: {existingQuizzes.length + 1}
                    </div>
                  </div>
                </div>

                {/* Optional Image URL */}
                <div className="space-y-2">
                  <Label htmlFor="imageUrl">Image URL (Optional)</Label>
                  <div className="flex gap-2">
                    <Input
                      id="imageUrl"
                      type="url"
                      placeholder="https://example.com/image.jpg"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      className="bg-white/5 border-white/10"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="flex-shrink-0"
                    >
                      <ImageIcon className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* Submit Button */}
                <Button
                  onClick={handleSubmit}
                  disabled={isUploading}
                  className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                  size="lg"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Creating Quiz...
                    </>
                  ) : (
                    <>
                      <Plus className="w-5 h-5 mr-2" />
                      Create Quiz
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Existing Quizzes Sidebar */}
          <div className="lg:col-span-1">
            <Card className="bg-white/5 backdrop-blur-xl border-white/10">
              <CardHeader>
                <CardTitle className="text-white flex items-center justify-between">
                  <span>Existing Quizzes</span>
                  <Badge variant="secondary">{existingQuizzes.length}</Badge>
                </CardTitle>
                <CardDescription className="text-gray-400">
                  For {REEL_SERIES.find(s => s.id === selectedSeries)?.name}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isLoadingQuizzes ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-purple-400" />
                  </div>
                ) : existingQuizzes.length === 0 ? (
                  <div className="text-center py-8 text-gray-400">
                    <Brain className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p className="text-sm">No quizzes yet</p>
                    <p className="text-xs mt-1">Create your first quiz!</p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[600px] overflow-y-auto">
                    {existingQuizzes.map((quiz, index) => (
                      <div
                        key={quiz.id}
                        className="p-3 bg-white/5 rounded-lg border border-white/10 hover:bg-white/10 transition-colors"
                      >
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <span className="text-xs font-bold text-purple-400">#{index + 1}</span>
                          <Badge
                            variant="outline"
                            className={`text-xs ${
                              quiz.difficulty === 'easy'
                                ? 'border-green-400/50 text-green-400'
                                : quiz.difficulty === 'medium'
                                ? 'border-yellow-400/50 text-yellow-400'
                                : 'border-red-400/50 text-red-400'
                            }`}
                          >
                            {quiz.difficulty}
                          </Badge>
                        </div>
                        <p className="text-sm text-white/90 line-clamp-2 mb-2">
                          {quiz.question}
                        </p>
                        <div className="flex items-center justify-between text-xs text-gray-400">
                          <span>{quiz.xpReward} XP</span>
                          <span>Correct: {String.fromCharCode(65 + quiz.correctAnswer)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Clear Cache Button */}
                <Button
                  onClick={handleClearCache}
                  variant="outline"
                  size="sm"
                  className="w-full mt-4"
                >
                  Clear Cache
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
