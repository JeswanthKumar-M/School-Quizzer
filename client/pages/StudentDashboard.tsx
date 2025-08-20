import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useSocket } from '@/contexts/SocketContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  BookOpen,
  Clock,
  Trophy,
  TrendingUp,
  LogOut,
  Brain,
  Target,
  Award,
  Calendar
} from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Quiz, QuizAttempt, QUIZ_CATEGORIES, Student } from '@shared/types';

export default function StudentDashboard() {
  const { user, logout } = useAuth();
  const { socket } = useSocket();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const student = user as Student;

  useEffect(() => {
    fetchData();
  }, []);

  // Socket.io real-time updates
  useEffect(() => {
    if (socket) {
      socket.on('new_quiz_added', (data) => {
        console.log('New quiz available:', data);
        // Refresh quizzes to show new quiz
        fetchQuizzes();

        // Show notification if supported
        if (window.Notification && Notification.permission === 'granted') {
          new Notification('New Quiz Available!', {
            body: `A new quiz "${data.quiz.title}" has been added in ${data.quiz.category}`,
            icon: '/favicon.ico'
          });
        }
      });

      socket.on('quiz_updated', (data) => {
        console.log('Quiz updated:', data);
        // Refresh quizzes to show updated quiz
        fetchQuizzes();
      });

      return () => {
        socket.off('new_quiz_added');
        socket.off('quiz_updated');
      };
    }
  }, [socket]);

  const fetchQuizzes = async () => {
    try {
      const response = await fetch('/api/quizzes');
      const data = await response.json();
      setQuizzes(data);
    } catch (error) {
      console.error('Error fetching quizzes:', error);
    }
  };

  const fetchAttempts = async () => {
    try {
      const response = await fetch('/api/student/attempts', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('quiz_app_token')}`
        }
      });
      const data = await response.json();
      setAttempts(data);
    } catch (error) {
      console.error('Error fetching attempts:', error);
    }
  };

  const fetchData = async () => {
    try {
      await Promise.all([fetchQuizzes(), fetchAttempts()]);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getQuizzesByCategory = () => {
    return QUIZ_CATEGORIES.map(category => ({
      category,
      quizzes: quizzes.filter(quiz => quiz.category === category),
      completed: attempts.filter(attempt => {
        const quiz = quizzes.find(q => q.id === attempt.quizId);
        return quiz?.category === category;
      }).length
    }));
  };

  const getRecentAttempts = () => {
    return attempts
      .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime())
      .slice(0, 5);
  };

  const getTotalScore = () => {
    if (attempts.length === 0) return 0;

    // Ensure all scores are valid numbers
    const validScores = attempts
      .map(attempt => attempt.score)
      .filter(score => typeof score === 'number' && !isNaN(score) && score >= 0 && score <= 100);

    if (validScores.length === 0) return 0;

    return Math.round(validScores.reduce((sum, score) => sum + score, 0) / validScores.length);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center quiz-bg">
        <div className="text-center">
          <div className="animate-spin h-12 w-12 border-4 border-indigo-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-indigo-600 font-medium">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen quiz-bg dark-mode-transition">
      {/* Header */}
      <header className="nav-enhanced border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <Brain className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold text-enhanced">School Quizzer</h1>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm text-muted-enhanced">Welcome back,</p>
                <p className="font-semibold text-enhanced">{student.name}</p>
                <p className="text-xs text-muted-enhanced">ID: {student.studentId}</p>
              </div>
              <ThemeToggle />
              <Button variant="outline" onClick={logout} className="flex items-center gap-2">
                <LogOut className="w-4 h-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="glass-effect enhanced-card border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-enhanced">Total Quizzes</p>
                  <p className="text-3xl font-bold text-enhanced">{attempts.length}</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/50 rounded-lg flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-blue-600 dark:text-blue-300" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-effect enhanced-card border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-enhanced">Average Score</p>
                  <p className="text-3xl font-bold text-enhanced">{getTotalScore()}%</p>
                </div>
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900/50 rounded-lg flex items-center justify-center">
                  <Trophy className="w-6 h-6 text-green-600 dark:text-green-300" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-effect enhanced-card border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-enhanced">Categories</p>
                  <p className="text-3xl font-bold text-enhanced">{QUIZ_CATEGORIES.length}</p>
                </div>
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/50 rounded-lg flex items-center justify-center">
                  <Target className="w-6 h-6 text-purple-600 dark:text-purple-300" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-effect enhanced-card border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-enhanced">Best Score</p>
                  <p className="text-3xl font-bold text-enhanced">{attempts.length > 0 ? Math.max(...attempts.map(a => a.score)) : 0}%</p>
                </div>
                <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/50 rounded-lg flex items-center justify-center">
                  <Award className="w-6 h-6 text-yellow-600 dark:text-yellow-300" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="quizzes" className="space-y-6">
          <TabsList className="glass-effect enhanced-card border border-slate-200 dark:border-slate-700/50">
            <TabsTrigger value="quizzes" className="flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              Available Quizzes
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Quiz History
            </TabsTrigger>
          </TabsList>

          <TabsContent value="quizzes" className="space-y-6">
            <div className="grid gap-6">
              {getQuizzesByCategory().map(({ category, quizzes: categoryQuizzes, completed }) => (
                <Card key={category} className="glass-effect enhanced-card border-0">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-lg">{category}</CardTitle>
                        <CardDescription>
                          {categoryQuizzes.length} quiz{categoryQuizzes.length !== 1 ? 'es' : ''} available
                        </CardDescription>
                      </div>
                      <Badge variant="secondary">
                        {completed}/{categoryQuizzes.length} completed
                      </Badge>
                    </div>
                    {categoryQuizzes.length > 0 && (
                      <Progress 
                        value={(completed / categoryQuizzes.length) * 100} 
                        className="mt-2"
                      />
                    )}
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-3">
                      {categoryQuizzes.map(quiz => {
                        const attempt = attempts.find(a => a.quizId === quiz.id);
                        return (
                          <div key={quiz.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200 dark:border-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-700/60 quiz-card">
                            <div>
                              <h4 className="font-medium text-enhanced">{quiz.title}</h4>
                              <div className="flex items-center gap-4 mt-1 text-sm text-muted-enhanced">
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {quiz.timeLimit} minutes
                                </span>
                                <span>{quiz.questions.length} questions</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              {attempt && (
                                <Badge variant={attempt.score >= 70 ? "default" : "secondary"}>
                                  {attempt.score}%
                                </Badge>
                              )}
                              <Link to={`/quiz/${quiz.id}`}>
                                <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700">
                                  {attempt ? 'Retake' : 'Start'} Quiz
                                </Button>
                              </Link>
                            </div>
                          </div>
                        );
                      })}
                      {categoryQuizzes.length === 0 && (
                        <p className="text-muted-enhanced text-center py-4">No quizzes available in this category yet.</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="history" className="space-y-6">
            <Card className="glass-effect enhanced-card border-0">
              <CardHeader>
                <CardTitle>Recent Quiz Attempts</CardTitle>
                <CardDescription>Your latest quiz results and performance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {getRecentAttempts().map(attempt => {
                    const quiz = quizzes.find(q => q.id === attempt.quizId);
                    if (!quiz) return null;
                    
                    return (
                      <div key={attempt.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200 dark:border-slate-700/50 quiz-card">
                        <div>
                          <h4 className="font-medium text-enhanced">{quiz.title}</h4>
                          <div className="flex items-center gap-4 mt-1 text-sm text-muted-enhanced">
                            <span>{quiz.category}</span>
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {new Date(attempt.completedAt).toLocaleDateString()}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {Math.round(attempt.timeSpent / 60)} minutes
                            </span>
                          </div>
                        </div>
                        <Badge 
                          variant={attempt.score >= 70 ? "default" : "secondary"}
                          className="text-lg px-3 py-1"
                        >
                          {attempt.score}%
                        </Badge>
                      </div>
                    );
                  })}
                  {attempts.length === 0 && (
                    <p className="text-muted-enhanced text-center py-8">No quiz attempts yet. Start taking quizzes to see your history here!</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
