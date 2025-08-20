import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Clock, 
  Brain, 
  CheckCircle, 
  AlertTriangle,
  Trophy,
  ArrowLeft
} from 'lucide-react';
import { Quiz, Question, QuizSubmissionResponse, Student } from '@shared/types';

export default function QuizPage() {
  const { quizId } = useParams<{ quizId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [hasStarted, setHasStarted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<QuizSubmissionResponse | null>(null);
  const [startTime, setStartTime] = useState<Date | null>(null);

  const student = user as Student;

  useEffect(() => {
    fetchQuiz();
  }, [quizId]);

  useEffect(() => {
    if (hasStarted && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            handleSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [hasStarted, timeLeft]);

  const fetchQuiz = async () => {
    try {
      const response = await fetch(`/api/quizzes/${quizId}`);
      if (!response.ok) {
        throw new Error('Quiz not found');
      }
      const quizData = await response.json();
      setQuiz(quizData);
      setTimeLeft(quizData.timeLimit * 60); // Convert minutes to seconds
      setAnswers(new Array(quizData.questions.length).fill(-1));
    } catch (error) {
      console.error('Error fetching quiz:', error);
      navigate('/student');
    } finally {
      setIsLoading(false);
    }
  };

  const startQuiz = () => {
    setHasStarted(true);
    setStartTime(new Date());
  };

  const handleAnswerSelect = (answerIndex: number) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestionIndex] = answerIndex;
    setAnswers(newAnswers);
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < (quiz?.questions.length || 0) - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const prevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    if (!quiz || !startTime || isSubmitting) return;
    
    setIsSubmitting(true);
    
    try {
      const timeSpent = Math.floor((new Date().getTime() - startTime.getTime()) / 1000);
      
      const response = await fetch('/api/quiz/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('quiz_app_token')}`
        },
        body: JSON.stringify({
          quizId: quiz.id,
          answers,
          timeSpent
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to submit quiz');
      }

      const resultData: QuizSubmissionResponse = await response.json();
      setResult(resultData);
    } catch (error) {
      console.error('Error submitting quiz:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getCompletionPercentage = () => {
    const answeredQuestions = answers.filter(answer => answer !== -1).length;
    return (answeredQuestions / (quiz?.questions.length || 1)) * 100;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center quiz-bg">
        <div className="text-center">
          <div className="animate-spin h-12 w-12 border-4 border-indigo-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-indigo-600 dark:text-indigo-400 font-medium">Loading quiz...</p>
        </div>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="min-h-screen flex items-center justify-center quiz-bg">
        <Card className="max-w-md mx-auto">
          <CardContent className="p-8 text-center">
            <AlertTriangle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-enhanced mb-2">Quiz Not Found</h2>
            <p className="text-muted-enhanced mb-4">The requested quiz could not be found.</p>
            <Button onClick={() => navigate('/student')}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show result page after submission
  if (result) {
    return (
      <div className="min-h-screen quiz-bg flex items-center justify-center p-4">
        <Card className="max-w-2xl mx-auto glass-effect enhanced-card border-0 shadow-xl">
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trophy className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-2xl">Quiz Complete!</CardTitle>
            <CardDescription>Here are your results for {quiz.title}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center">
              <div className="text-4xl font-bold text-enhanced mb-2">{result.score}%</div>
              <Badge 
                variant={result.score >= 70 ? "default" : "secondary"}
                className="text-lg px-4 py-2"
              >
                {result.score >= 70 ? 'Passed' : 'Needs Improvement'}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <CheckCircle className="w-8 h-8 text-green-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-green-900 dark:text-green-400">{result.correctCount}</div>
                <div className="text-sm text-green-700 dark:text-green-300">Correct Answers</div>
              </div>
              <div className="text-center p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                <AlertTriangle className="w-8 h-8 text-red-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-red-900 dark:text-red-400">{result.totalQuestions - result.correctCount}</div>
                <div className="text-sm text-red-700 dark:text-red-300">Incorrect Answers</div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm text-muted-enhanced">
                <span>Questions Answered:</span>
                <span>{quiz.questions.length}/{quiz.questions.length}</span>
              </div>
              <div className="flex justify-between text-sm text-muted-enhanced">
                <span>Time Spent:</span>
                <span>{Math.round(result.attempt.timeSpent / 60)} minutes</span>
              </div>
              <div className="flex justify-between text-sm text-muted-enhanced">
                <span>Category:</span>
                <span>{quiz.category}</span>
              </div>
            </div>

            {/* Question-by-Question Breakdown */}
            <div className="mt-6">
              <h3 className="text-lg font-semibold text-enhanced mb-4">Question Review</h3>
              <div className="space-y-3 max-h-60 overflow-y-auto">
                {quiz.questions.map((question, index) => {
                  const isCorrect = result.questionResults[index];
                  const userAnswer = result.attempt.answers[index];
                  const correctAnswer = result.correctAnswers[index];

                  return (
                    <div key={index} className={`p-3 rounded-lg border ${
                      isCorrect
                        ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                        : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                    }`}>
                      <div className="flex items-start gap-3">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                          isCorrect ? 'bg-green-500' : 'bg-red-500'
                        }`}>
                          {isCorrect ? (
                            <CheckCircle className="w-4 h-4 text-white" />
                          ) : (
                            <AlertTriangle className="w-4 h-4 text-white" />
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-enhanced mb-1">
                            Q{index + 1}: {question.question}
                          </p>
                          <div className="text-xs text-muted-enhanced">
                            <div className={`${isCorrect ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'}`}>
                              Your answer: {question.options[userAnswer] || 'Not answered'}
                            </div>
                            {!isCorrect && (
                              <div className="text-green-700 dark:text-green-300 mt-1">
                                Correct answer: {question.options[correctAnswer]}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex gap-4">
              <Button 
                onClick={() => navigate('/student')} 
                className="flex-1"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>
              <Button 
                onClick={() => window.location.reload()} 
                variant="outline"
                className="flex-1"
              >
                Retake Quiz
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show quiz start screen
  if (!hasStarted) {
    return (
      <div className="min-h-screen quiz-bg flex items-center justify-center p-4">
        <Card className="max-w-2xl mx-auto glass-effect enhanced-card border-0 shadow-xl">
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Brain className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-2xl">{quiz.title}</CardTitle>
            <CardDescription>Category: {quiz.category}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <strong>Important:</strong> Once you start the quiz, you cannot pause it. Make sure you have enough time to complete it.
              </AlertDescription>
            </Alert>

            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <Clock className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-blue-900">{quiz.timeLimit}</div>
                <div className="text-sm text-blue-700">Minutes</div>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <Brain className="w-8 h-8 text-purple-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-purple-900">{quiz.questions.length}</div>
                <div className="text-sm text-purple-700">Questions</div>
              </div>
            </div>

            <div className="text-center">
              <Button 
                onClick={startQuiz}
                size="lg"
                className="bg-indigo-600 hover:bg-indigo-700 px-8"
              >
                Start Quiz
              </Button>
            </div>

            <div className="text-center">
              <Button 
                variant="outline" 
                onClick={() => navigate('/student')}
                className="flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show quiz interface
  const currentQuestion = quiz.questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === quiz.questions.length - 1;

  return (
    <div className="min-h-screen quiz-bg">
      {/* Header with timer */}
      <header className="nav-enhanced border-b sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <Brain className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-enhanced">{quiz.title}</h1>
                <p className="text-sm text-muted-enhanced">{quiz.category}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-muted-enhanced" />
                  <span className={`font-mono text-lg font-bold ${timeLeft < 60 ? 'text-red-600' : 'text-enhanced'}`}>
                    {formatTime(timeLeft)}
                  </span>
                </div>
                <p className="text-xs text-muted-enhanced">Time remaining</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-enhanced">
              Question {currentQuestionIndex + 1} of {quiz.questions.length}
            </span>
            <span className="text-sm text-muted-enhanced">
              {Math.round(getCompletionPercentage())}% complete
            </span>
          </div>
          <Progress value={((currentQuestionIndex + 1) / quiz.questions.length) * 100} className="h-2" />
        </div>

        <Card className="glass-effect enhanced-card border border-slate-200 dark:border-slate-700/50 shadow-xl">
          <CardHeader>
            <CardTitle className="text-xl">{currentQuestion.question}</CardTitle>
            <CardDescription>Select the best answer</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {currentQuestion.options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleAnswerSelect(index)}
                className={`w-full p-4 text-left rounded-lg border-2 quiz-option ${
                  answers[currentQuestionIndex] === index
                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-900 dark:text-indigo-100'
                    : 'border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800/50 hover:border-gray-300 dark:hover:border-slate-500 hover:bg-gray-50 dark:hover:bg-slate-700/50 text-enhanced'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                    answers[currentQuestionIndex] === index
                      ? 'border-indigo-500 bg-indigo-500'
                      : 'border-gray-300 dark:border-slate-500'
                  }`}>
                    {answers[currentQuestionIndex] === index && (
                      <CheckCircle className="w-4 h-4 text-white" />
                    )}
                  </div>
                  <span className="font-medium">{String.fromCharCode(65 + index)}.</span>
                  <span>{option}</span>
                </div>
              </button>
            ))}
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between items-center mt-8">
          <Button
            variant="outline"
            onClick={prevQuestion}
            disabled={currentQuestionIndex === 0}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Previous
          </Button>

          <div className="flex gap-4">
            {isLastQuestion ? (
              <Button
                onClick={handleSubmit}
                disabled={isSubmitting || answers.includes(-1)}
                className="bg-green-600 hover:bg-green-700 px-8"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Quiz'}
              </Button>
            ) : (
              <Button
                onClick={nextQuestion}
                className="bg-indigo-600 hover:bg-indigo-700 px-8"
              >
                Next Question
              </Button>
            )}
          </div>
        </div>

        {/* Completion warning */}
        {answers.includes(-1) && (
          <Alert className="mt-4">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              You have {answers.filter(a => a === -1).length} unanswered question{answers.filter(a => a === -1).length !== 1 ? 's' : ''}. 
              Please answer all questions before submitting.
            </AlertDescription>
          </Alert>
        )}
      </main>
    </div>
  );
}
