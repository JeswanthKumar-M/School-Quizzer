import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useSocket } from '@/contexts/SocketContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import {
  Users,
  BookOpen,
  TrendingUp,
  LogOut,
  Brain,
  Plus,
  Search,
  Trophy,
  Clock,
  Target
} from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Quiz, QuizAttempt, Student, Teacher, QUIZ_CATEGORIES } from '@shared/types';

export default function TeacherDashboard() {
  const { user, logout } = useAuth();
  const { socket } = useSocket();
  const [students, setStudents] = useState<Student[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [performanceFilter, setPerformanceFilter] = useState<'all' | 'top' | 'struggling'>('all');
  const [isLoading, setIsLoading] = useState(true);

  const teacher = user as Teacher;

  useEffect(() => {
    fetchData();
  }, []);

  // Socket.io real-time updates
  useEffect(() => {
    if (socket) {
      socket.on('quiz_submitted', (data) => {
        console.log('New quiz submission:', data);
        // Refresh attempts data immediately and validate
        fetchAttempts().then(() => {
          console.log('Data refreshed after quiz submission');
        }).catch(error => {
          console.error('Failed to refresh data after quiz submission:', error);
        });

        // Show a toast notification
        if (window.Notification && Notification.permission === 'granted') {
          new Notification('New Quiz Submission', {
            body: `A student just completed a quiz!`,
            icon: '/favicon.ico'
          });
        }
      });

      socket.on('new_quiz_added', (data) => {
        console.log('New quiz added:', data);
        // Refresh quizzes data
        fetchQuizzes();
      });

      socket.on('quiz_updated', (data) => {
        console.log('Quiz updated:', data);
        // Refresh quizzes data
        fetchQuizzes();
      });

      socket.on('quiz_deleted', (data) => {
        console.log('Quiz deleted:', data);
        // Refresh both quizzes and attempts data since attempts for this quiz are also deleted
        fetchQuizzes();
        fetchAttempts();
      });

      return () => {
        socket.off('quiz_submitted');
        socket.off('new_quiz_added');
        socket.off('quiz_updated');
        socket.off('quiz_deleted');
      };
    }
  }, [socket]);

  const fetchData = async () => {
    try {
      await Promise.all([
        fetchStudents(),
        fetchQuizzes(),
        fetchAttempts()
      ]);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchStudents = async () => {
    try {
      const response = await fetch('/api/teacher/students', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('quiz_app_token')}`
        }
      });
      if (!response.ok) {
        throw new Error(`Failed to fetch students: ${response.status}`);
      }
      const data = await response.json();
      // Validate data structure
      if (Array.isArray(data)) {
        setStudents(data);
      } else {
        console.error('Invalid students data received:', data);
        setStudents([]);
      }
    } catch (error) {
      console.error('Error fetching students:', error);
      setStudents([]);
    }
  };

  const fetchQuizzes = async () => {
    try {
      const response = await fetch('/api/quizzes');
      if (!response.ok) {
        throw new Error(`Failed to fetch quizzes: ${response.status}`);
      }
      const data = await response.json();
      if (Array.isArray(data)) {
        setQuizzes(data);
      } else {
        console.error('Invalid quizzes data received:', data);
        setQuizzes([]);
      }
    } catch (error) {
      console.error('Error fetching quizzes:', error);
      setQuizzes([]);
    }
  };

  const fetchAttempts = async () => {
    try {
      const response = await fetch('/api/teacher/attempts', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('quiz_app_token')}`
        }
      });
      if (!response.ok) {
        throw new Error(`Failed to fetch attempts: ${response.status}`);
      }
      const data = await response.json();
      if (Array.isArray(data)) {
        setAttempts(data);
      } else {
        console.error('Invalid attempts data received:', data);
        setAttempts([]);
      }
    } catch (error) {
      console.error('Error fetching attempts:', error);
      setAttempts([]);
    }
  };

  // Helper functions - define before use
  const getStudentAttempts = (studentId: string) => {
    return attempts.filter(attempt => attempt.studentId === studentId);
  };

  const getStudentAverageScore = (studentId: string) => {
    const studentAttempts = getStudentAttempts(studentId);
    if (studentAttempts.length === 0) return 0;

    // Ensure all scores are valid numbers
    const validScores = studentAttempts
      .map(attempt => attempt.score)
      .filter(score => typeof score === 'number' && !isNaN(score) && score >= 0 && score <= 100);

    if (validScores.length === 0) return 0;

    return Math.round(validScores.reduce((sum, score) => sum + score, 0) / validScores.length);
  };

  // Filtered students logic - now can use the functions above
  const filteredStudents = students.filter(student => {
    // Text search filter
    const matchesSearch = student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.studentId.toLowerCase().includes(searchQuery.toLowerCase());

    // Performance filter
    if (performanceFilter === 'all') {
      return matchesSearch;
    } else if (performanceFilter === 'top') {
      const studentAttempts = getStudentAttempts(student.id);
      const avgScore = getStudentAverageScore(student.id);
      return matchesSearch && studentAttempts.length > 0 && avgScore >= 80;
    } else if (performanceFilter === 'struggling') {
      const studentAttempts = getStudentAttempts(student.id);
      const avgScore = getStudentAverageScore(student.id);
      return matchesSearch && studentAttempts.length > 0 && avgScore < 60;
    }
    return matchesSearch;
  });

  const getTotalStats = () => {
    const activeStudents = students.filter(student =>
      attempts.some(attempt => attempt.studentId === student.id)
    ).length;

    const recentAttempts = attempts.filter(attempt => {
      const attemptDate = new Date(attempt.completedAt);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return attemptDate >= weekAgo;
    });

    const topPerformers = students.filter(student => {
      const studentAttempts = getStudentAttempts(student.id);
      const avgScore = getStudentAverageScore(student.id);
      return studentAttempts.length > 0 && avgScore >= 80;
    }).length;

    const strugglingStudents = students.filter(student => {
      const studentAttempts = getStudentAttempts(student.id);
      const avgScore = getStudentAverageScore(student.id);
      return studentAttempts.length > 0 && avgScore < 60;
    }).length;

    return {
      totalStudents: students.length,
      activeStudents,
      recentActivity: recentAttempts.length,
      topPerformers,
      strugglingStudents,
      totalQuizzes: quizzes.length,
      totalAttempts: attempts.length,
      averageScore: attempts.length > 0 ? Math.round(attempts.reduce((sum, attempt) => sum + attempt.score, 0) / attempts.length) : 0
    };
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center quiz-bg">
        <div className="text-center">
          <div className="animate-spin h-12 w-12 border-4 border-emerald-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-emerald-600 font-medium">Loading teacher dashboard...</p>
        </div>
      </div>
    );
  }

  const stats = getTotalStats();

  return (
    <div className="min-h-screen quiz-bg dark-mode-transition">
      {/* Header */}
      <header className="nav-enhanced border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
                <Brain className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold text-enhanced">School Quizzer - Teacher Portal</h1>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm text-muted-enhanced">Welcome,</p>
                <p className="font-semibold text-enhanced">{teacher.name}</p>
                <p className="text-xs text-muted-enhanced">Teacher</p>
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
        {/* Analytics Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="glass-effect enhanced-card border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-enhanced">Active Students</p>
                  <p className="text-3xl font-bold text-enhanced">{stats.activeStudents}</p>
                  <p className="text-xs text-muted-enhanced">out of {stats.totalStudents}</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/50 rounded-lg flex items-center justify-center">
                  <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-effect enhanced-card border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-enhanced">Recent Activity</p>
                  <p className="text-3xl font-bold text-enhanced">{stats.recentActivity}</p>
                  <p className="text-xs text-muted-enhanced">quizzes this week</p>
                </div>
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900/50 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card
            className="glass-effect enhanced-card border-0 cursor-pointer hover:shadow-xl transition-shadow"
            onClick={() => {
              console.log('Top Performers clicked');
              console.log('Total students:', students.length);
              console.log('Total attempts:', attempts.length);

              const topStudents = students.filter(student => {
                const studentAttempts = getStudentAttempts(student.id);
                const avgScore = getStudentAverageScore(student.id);
                const isTopPerformer = studentAttempts.length > 0 && avgScore >= 80;
                if (isTopPerformer) {
                  console.log(`Top performer: ${student.name} (${avgScore}% avg, ${studentAttempts.length} attempts)`);
                }
                return isTopPerformer;
              });

              console.log('Top performers found:', topStudents.length);

              setSelectedStudent(null);
              setSearchQuery('');
              setPerformanceFilter('top');
            }}
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-enhanced">Top Performers</p>
                  <p className="text-3xl font-bold text-enhanced">{stats.topPerformers}</p>
                  <p className="text-xs text-muted-enhanced">80%+ average • Click to view</p>
                </div>
                <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/50 rounded-lg flex items-center justify-center">
                  <Trophy className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card
            className="glass-effect enhanced-card border-0 cursor-pointer hover:shadow-xl transition-shadow"
            onClick={() => {
              console.log('Need Attention clicked');

              const strugglingStudents = students.filter(student => {
                const studentAttempts = getStudentAttempts(student.id);
                const avgScore = getStudentAverageScore(student.id);
                const isStruggling = studentAttempts.length > 0 && avgScore < 60;
                if (isStruggling) {
                  console.log(`Struggling student: ${student.name} (${avgScore}% avg, ${studentAttempts.length} attempts)`);
                }
                return isStruggling;
              });

              console.log('Struggling students found:', strugglingStudents.length);

              setSelectedStudent(null);
              setSearchQuery('');
              setPerformanceFilter('struggling');
            }}
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-enhanced">Need Attention</p>
                  <p className="text-3xl font-bold text-enhanced">{stats.strugglingStudents}</p>
                  <p className="text-xs text-muted-enhanced">below 60% average • Click to view</p>
                </div>
                <div className="w-12 h-12 bg-red-100 dark:bg-red-900/50 rounded-lg flex items-center justify-center">
                  <Target className="w-6 h-6 text-red-600 dark:text-red-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="glass-effect enhanced-card border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-enhanced">Quick Actions</h3>
                <BookOpen className="w-5 h-5 text-muted-enhanced" />
              </div>
              <div className="space-y-3">
                <Link to="/teacher/create-quiz">
                  <Button className="w-full bg-emerald-600 hover:bg-emerald-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Create New Quiz
                  </Button>
                </Link>
                <Button variant="outline" className="w-full" onClick={() => window.location.reload()}>
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Refresh Data
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-effect enhanced-card border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-enhanced">Categories Overview</h3>
                <Target className="w-5 h-5 text-muted-enhanced" />
              </div>
              <div className="space-y-2">
                {QUIZ_CATEGORIES.slice(0, 3).map(category => {
                  const categoryQuizzes = quizzes.filter(q => q.category === category);
                  return (
                    <div key={category} className="flex justify-between items-center text-sm">
                      <span className="text-muted-enhanced">{category}</span>
                      <Badge variant="outline">{categoryQuizzes.length} quiz{categoryQuizzes.length !== 1 ? 'es' : ''}</Badge>
                    </div>
                  );
                })}
                <p className="text-xs text-muted-enhanced mt-2">
                  +{QUIZ_CATEGORIES.length - 3} more categories
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-effect enhanced-card border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-enhanced">Recent Stats</h3>
                <Trophy className="w-5 h-5 text-muted-enhanced" />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-enhanced">Total Quizzes</span>
                  <span className="font-medium text-enhanced">{stats.totalQuizzes}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-enhanced">Total Attempts</span>
                  <span className="font-medium text-enhanced">{stats.totalAttempts}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-enhanced">Class Average</span>
                  <Badge variant={stats.averageScore >= 70 ? "default" : "secondary"}>
                    {stats.averageScore}%
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="students" className="space-y-6">
          <TabsList className="glass-effect enhanced-card border border-slate-200 dark:border-slate-700/50">
            <TabsTrigger value="students" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Student Management
            </TabsTrigger>
            <TabsTrigger value="quizzes" className="flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              Quiz Management
            </TabsTrigger>
          </TabsList>

          <TabsContent value="students" className="space-y-6">
            <div className="flex gap-4">
              {/* Students List */}
              <Card className="flex-1 glass-effect enhanced-card border-0 shadow-lg">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        Students ({filteredStudents.length})
                        {performanceFilter !== 'all' && (
                          <Badge
                            variant="outline"
                            className="cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700"
                            onClick={() => setPerformanceFilter('all')}
                          >
                            {performanceFilter === 'top' ? 'Top Performers' : 'Need Attention'} ✕
                          </Badge>
                        )}
                      </CardTitle>
                      <CardDescription>
                        {performanceFilter === 'all'
                          ? 'Click on a student to view their quiz history'
                          : `Filtered by ${performanceFilter === 'top' ? 'top performers (80%+)' : 'students needing attention (<60%)'}`
                        }
                      </CardDescription>
                    </div>
                    <div className="relative">
                      <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-enhanced" />
                      <Input
                        placeholder="Search students..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 w-64"
                      />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {filteredStudents.length > 0 ? (
                      filteredStudents.map(student => {
                        const attempts = getStudentAttempts(student.id);
                        const avgScore = getStudentAverageScore(student.id);

                        return (
                          <div
                            key={student.id}
                            onClick={() => setSelectedStudent(student)}
                            className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                              selectedStudent?.id === student.id
                                ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-700'
                                : 'bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-700/60 border-slate-200 dark:border-slate-700/50'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <h4 className="font-medium text-enhanced">{student.name}</h4>
                                <p className="text-sm text-muted-enhanced">ID: {student.studentId}</p>
                              </div>
                              <div className="text-right">
                                <Badge variant={avgScore >= 70 ? "default" : "secondary"}>
                                  {avgScore}% avg
                                </Badge>
                                <p className="text-xs text-muted-enhanced mt-1">{attempts.length} attempts</p>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="text-center py-8">
                        <div className="text-muted-enhanced dark:text-muted-enhanced mb-2">
                          <Users className="w-12 h-12 mx-auto mb-4" />
                        </div>
                        <p className="text-muted-enhanced font-medium">
                          {performanceFilter === 'top'
                            ? 'No top performers found'
                            : performanceFilter === 'struggling'
                            ? 'No students need attention'
                            : searchQuery
                            ? 'No students match your search'
                            : 'No students found'
                          }
                        </p>
                        <p className="text-sm text-muted-enhanced mt-1">
                          {performanceFilter === 'top'
                            ? 'Students need 80%+ average score with at least one quiz attempt'
                            : performanceFilter === 'struggling'
                            ? 'Looking for students with <60% average score'
                            : searchQuery
                            ? 'Try adjusting your search terms'
                            : 'Students will appear here once data is loaded'
                          }
                        </p>
                        {performanceFilter !== 'all' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setPerformanceFilter('all')}
                            className="mt-3"
                          >
                            Show All Students
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Student Details */}
              <Card className="flex-1 glass-effect enhanced-card border-0 shadow-lg">
                <CardHeader>
                  <CardTitle>
                    {selectedStudent ? `${selectedStudent.name}'s Performance` : 'Select a Student'}
                  </CardTitle>
                  <CardDescription>
                    {selectedStudent ? `Student ID: ${selectedStudent.studentId}` : 'Choose a student from the list to view their quiz history'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {selectedStudent ? (
                    <div className="space-y-4">
                      {getStudentAttempts(selectedStudent.id).map(attempt => {
                        const quiz = quizzes.find(q => q.id === attempt.quizId);
                        if (!quiz) return null;
                        
                        return (
                          <div key={attempt.id} className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200 dark:border-slate-700/50">
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="font-medium text-enhanced">{quiz.title}</h4>
                              <Badge variant={attempt.score >= 70 ? "default" : "secondary"}>
                                {attempt.score}%
                              </Badge>
                            </div>
                            <div className="flex items-center gap-4 text-sm text-muted-enhanced">
                              <span>{quiz.category}</span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {Math.round(attempt.timeSpent / 60)} minutes
                              </span>
                              <span>{new Date(attempt.completedAt).toLocaleDateString()}</span>
                            </div>
                          </div>
                        );
                      })}
                      {getStudentAttempts(selectedStudent.id).length === 0 && (
                        <p className="text-muted-enhanced text-center py-8">This student hasn't taken any quizzes yet.</p>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-12 text-muted-enhanced">
                      <Users className="w-12 h-12 mx-auto mb-4 text-muted-enhanced" />
                      <p>Select a student to view their quiz performance and history</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="quizzes" className="space-y-6">
            <Card className="glass-effect enhanced-card border-0 shadow-lg">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Quiz Management</CardTitle>
                    <CardDescription>Create and manage quizzes for your students</CardDescription>
                  </div>
                  <Link to="/teacher/create-quiz">
                    <Button className="btn-primary-enhanced flex items-center gap-2">
                      <Plus className="w-4 h-4" />
                      Create New Quiz
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  {QUIZ_CATEGORIES.map(category => {
                    const categoryQuizzes = quizzes.filter(quiz => quiz.category === category);
                    const categoryAttempts = attempts.filter(attempt => {
                      const quiz = quizzes.find(q => q.id === attempt.quizId);
                      return quiz?.category === category;
                    });
                    
                    return (
                      <div key={category} className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200 dark:border-slate-700/50 quiz-card">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-medium text-enhanced">{category}</h4>
                          <div className="flex items-center gap-4 text-sm text-muted-enhanced">
                            <span>{categoryQuizzes.length} quiz{categoryQuizzes.length !== 1 ? 'es' : ''}</span>
                            <span>{categoryAttempts.length} attempts</span>
                            <Badge variant="outline">
                              {categoryAttempts.length > 0 
                                ? Math.round(categoryAttempts.reduce((sum, attempt) => sum + attempt.score, 0) / categoryAttempts.length)
                                : 0}% avg
                            </Badge>
                          </div>
                        </div>
                        <div className="space-y-2">
                          {categoryQuizzes.map(quiz => (
                            <div key={quiz.id} className="flex items-center justify-between p-3 bg-white dark:bg-slate-800/80 rounded border border-slate-200 dark:border-slate-600/50 hover:bg-slate-50 dark:hover:bg-slate-700/60 quiz-card">
                              <div>
                                <h5 className="font-medium text-enhanced">{quiz.title}</h5>
                                <p className="text-sm text-muted-enhanced">{quiz.questions.length} questions • {quiz.timeLimit} minutes</p>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-sm text-muted-enhanced">
                                  {attempts.filter(a => a.quizId === quiz.id).length} attempts
                                </span>
                                <Link to={`/teacher/edit-quiz/${quiz.id}`}>
                                  <Button size="sm" variant="outline">
                                    Edit
                                  </Button>
                                </Link>
                              </div>
                            </div>
                          ))}
                          {categoryQuizzes.length === 0 && (
                            <p className="text-muted-enhanced text-center py-4">No quizzes in this category yet.</p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
