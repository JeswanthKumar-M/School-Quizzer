import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  Brain,
  Trash2,
  ArrowLeft,
  Save,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { QUIZ_CATEGORIES, Teacher, Quiz } from '@shared/types';

interface Question {
  question: string;
  options: string[];
  correctAnswer: number;
}

export default function EditQuiz() {
  const { quizId } = useParams<{ quizId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const teacher = user as Teacher;

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [timeLimit, setTimeLimit] = useState(5);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchQuiz();
  }, [quizId]);

  const fetchQuiz = async () => {
    try {
      const response = await fetch(`/api/quizzes/${quizId}`);
      if (!response.ok) {
        throw new Error('Quiz not found');
      }
      const quizData: Quiz = await response.json();
      
      setQuiz(quizData);
      setTitle(quizData.title);
      setCategory(quizData.category);
      setTimeLimit(quizData.timeLimit);
      setQuestions(quizData.questions.map(q => ({
        question: q.question,
        options: [...q.options],
        correctAnswer: q.correctAnswer
      })));
    } catch (error) {
      console.error('Error fetching quiz:', error);
      setError('Failed to load quiz');
    } finally {
      setIsLoading(false);
    }
  };

  const updateQuestion = (index: number, field: keyof Question, value: any) => {
    const updatedQuestions = [...questions];
    updatedQuestions[index] = { ...updatedQuestions[index], [field]: value };
    setQuestions(updatedQuestions);
  };

  const updateOption = (questionIndex: number, optionIndex: number, value: string) => {
    const updatedQuestions = [...questions];
    updatedQuestions[questionIndex].options[optionIndex] = value;
    setQuestions(updatedQuestions);
  };

  const setCorrectAnswer = (questionIndex: number, optionIndex: number) => {
    updateQuestion(questionIndex, 'correctAnswer', optionIndex);
  };

  const removeQuestion = (index: number) => {
    if (questions.length > 1) {
      setQuestions(questions.filter((_, i) => i !== index));
    }
  };

  const addQuestion = () => {
    setQuestions([...questions, { question: '', options: ['', '', '', ''], correctAnswer: 0 }]);
  };

  const validateQuiz = () => {
    if (!title.trim()) return 'Quiz title is required';
    if (!category) return 'Category is required';
    if (questions.length < 1) return 'At least one question is required';
    
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.question.trim()) return `Question ${i + 1} is required`;
      
      const validOptions = q.options.filter(opt => opt.trim());
      if (validOptions.length < 2) return `Question ${i + 1} needs at least 2 options`;
      
      if (!q.options[q.correctAnswer]?.trim()) return `Question ${i + 1} needs a valid correct answer`;
    }
    
    return null;
  };

  const handleSubmit = async () => {
    const validationError = validateQuiz();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const updatedQuiz = {
        ...quiz,
        title: title.trim(),
        category,
        timeLimit,
        questions: questions.map((q, index) => ({
          id: `q${index + 1}`,
          question: q.question.trim(),
          options: q.options.map(opt => opt.trim()).filter(opt => opt),
          correctAnswer: q.correctAnswer
        }))
      };

      const response = await fetch(`/api/teacher/quiz/${quizId}/edit`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('quiz_app_token')}`
        },
        body: JSON.stringify(updatedQuiz)
      });

      if (!response.ok) {
        throw new Error('Failed to update quiz');
      }

      navigate('/teacher', { replace: true });
    } catch (error) {
      console.error('Error updating quiz:', error);
      setError('Failed to update quiz. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteQuiz = async () => {
    setIsDeleting(true);
    setError('');

    try {
      const response = await fetch(`/api/teacher/quiz/${quizId}/delete`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('quiz_app_token')}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to delete quiz');
      }

      navigate('/teacher', { replace: true });
    } catch (error) {
      console.error('Error deleting quiz:', error);
      setError('Failed to delete quiz. Please try again.');
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center quiz-bg">
        <div className="text-center">
          <div className="animate-spin h-12 w-12 border-4 border-emerald-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-emerald-600 dark:text-emerald-400 font-medium">Loading quiz...</p>
        </div>
      </div>
    );
  }

  if (error && !quiz) {
    return (
      <div className="min-h-screen flex items-center justify-center quiz-bg">
        <Card className="max-w-md mx-auto">
          <CardContent className="p-8 text-center">
            <AlertTriangle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-enhanced mb-2">Quiz Not Found</h2>
            <p className="text-muted-enhanced mb-4">The requested quiz could not be found or you don't have permission to edit it.</p>
            <Button onClick={() => navigate('/teacher')}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen quiz-bg dark-mode-transition">
      {/* Header */}
      <header className="nav-enhanced border-b sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
                <Brain className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold text-enhanced">Edit Quiz</h1>
            </div>
            
            <div className="flex items-center gap-4">
              <ThemeToggle />
              <Button
                variant="outline"
                onClick={() => setShowDeleteConfirm(true)}
                className="flex items-center gap-2 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
              >
                <Trash2 className="w-4 h-4" />
                Delete Quiz
              </Button>
              <Button variant="outline" onClick={() => navigate('/teacher')} className="flex items-center gap-2">
                <ArrowLeft className="w-4 h-4" />
                Back to Dashboard
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="glass-effect enhanced-card border border-slate-200 dark:border-slate-700/50 shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="w-5 h-5 text-emerald-600" />
              Quiz Information
            </CardTitle>
            <CardDescription>Edit the details for your quiz</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Quiz Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="title">Quiz Title *</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter quiz title"
                  className="bg-white/60 dark:bg-slate-800/60 border-gray-300 dark:border-slate-600 focus-enhanced"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger className="bg-white/60 dark:bg-slate-800/60 border-gray-300 dark:border-slate-600 focus-enhanced">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {QUIZ_CATEGORIES.map(cat => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="timeLimit">Time Limit (minutes)</Label>
                <Input
                  id="timeLimit"
                  type="number"
                  min="1"
                  max="60"
                  value={timeLimit}
                  onChange={(e) => setTimeLimit(parseInt(e.target.value) || 5)}
                  className="bg-white/60 dark:bg-slate-800/60 border-gray-300 dark:border-slate-600 focus-enhanced"
                />
              </div>

              <div className="space-y-2">
                <Label>Quiz Summary</Label>
                <div className="p-3 bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-700/50 rounded-lg text-sm">
                  <p><strong>Questions:</strong> {questions.length}</p>
                  <p><strong>Duration:</strong> {timeLimit} minutes</p>
                  <p><strong>Category:</strong> {category || 'Not selected'}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Questions */}
        <div className="mt-8 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-enhanced">Questions ({questions.length})</h2>
            <Button onClick={addQuestion} className="btn-primary-enhanced flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              Add Question
            </Button>
          </div>

          {questions.map((question, questionIndex) => (
            <Card key={questionIndex} className="glass-effect enhanced-card border border-slate-200 dark:border-slate-700/50 shadow-lg">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Question {questionIndex + 1}</CardTitle>
                  {questions.length > 1 && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removeQuestion(questionIndex)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 dark:text-red-400 dark:hover:text-red-300"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Question Text *</Label>
                  <Textarea
                    value={question.question}
                    onChange={(e) => updateQuestion(questionIndex, 'question', e.target.value)}
                    placeholder="Enter your question here..."
                    className="bg-white/60 dark:bg-slate-800/60 border-gray-300 dark:border-slate-600 focus-enhanced"
                    rows={3}
                  />
                </div>

                <div className="space-y-3">
                  <Label>Answer Options *</Label>
                  {question.options.map((option, optionIndex) => (
                    <div key={optionIndex} className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setCorrectAnswer(questionIndex, optionIndex)}
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                          question.correctAnswer === optionIndex
                            ? 'border-emerald-500 bg-emerald-500'
                            : 'border-gray-300 hover:border-emerald-300 dark:border-gray-600 dark:hover:border-emerald-400'
                        }`}
                      >
                        {question.correctAnswer === optionIndex && (
                          <CheckCircle className="w-4 h-4 text-white" />
                        )}
                      </button>
                      <span className="font-medium text-muted-enhanced w-6">
                        {String.fromCharCode(65 + optionIndex)}.
                      </span>
                      <Input
                        value={option}
                        onChange={(e) => updateOption(questionIndex, optionIndex, e.target.value)}
                        placeholder={`Option ${String.fromCharCode(65 + optionIndex)}`}
                        className="flex-1 bg-white/60 dark:bg-slate-800/60 border-gray-300 dark:border-slate-600 focus-enhanced"
                      />
                      {question.correctAnswer === optionIndex && (
                        <Badge variant="default" className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200">
                          Correct
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Error Display */}
        {error && (
          <Alert variant="destructive" className="mt-6">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Submit Button */}
        <div className="mt-8 flex justify-center">
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting}
            size="lg"
            className="btn-primary-enhanced px-8"
          >
            {isSubmitting ? (
              <>Updating Quiz...</>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Update Quiz
              </>
            )}
          </Button>
        </div>

        {/* Delete Confirmation Dialog */}
        <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-red-600">Delete Quiz</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete "{title}"? This action cannot be undone.
                <br />
                <strong>This will also delete all student attempts for this quiz.</strong>
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isDeleting}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleDeleteQuiz}
                disabled={isDeleting}
                className="flex items-center gap-2"
              >
                {isDeleting ? (
                  <>Deleting...</>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    Delete Quiz
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
