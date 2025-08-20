import { RequestHandler } from "express";
import { QuizSubmissionRequest, QuizSubmissionResponse, QuizAttempt, Quiz, Question } from "@shared/types";
import { mockDb } from "../data/mockData";

// Get all quizzes (public)
export const getAllQuizzesHandler: RequestHandler = (req, res) => {
  try {
    const quizzes = mockDb.getAllQuizzes();
    res.json(quizzes);
  } catch (error) {
    console.error('Error fetching quizzes:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get quiz by ID (public)
export const getQuizByIdHandler: RequestHandler = (req, res) => {
  try {
    const { quizId } = req.params;
    const quiz = mockDb.getQuizById(quizId);
    
    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }
    
    res.json(quiz);
  } catch (error) {
    console.error('Error fetching quiz:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Delete quiz (teacher only)
export const deleteQuizHandler: RequestHandler = (req, res) => {
  try {
    const user = (req as any).user;
    const { quizId } = req.params;

    if (user.role !== 'teacher') {
      return res.status(403).json({ error: 'Only teachers can delete quizzes' });
    }

    const existingQuiz = mockDb.getQuizById(quizId);
    if (!existingQuiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }

    // Check if the teacher owns this quiz or allow any teacher for demo purposes
    // if (existingQuiz.createdBy !== user.userId) {
    //   return res.status(403).json({ error: 'You can only delete your own quizzes' });
    // }

    // Delete the quiz
    mockDb.deleteQuiz(quizId);

    // Also delete all attempts for this quiz to maintain data consistency
    mockDb.deleteAttemptsByQuizId(quizId);

    // Emit real-time update to all users
    const io = req.app.get('io');
    io.emit('quiz_deleted', {
      quizId,
      quizTitle: existingQuiz.title,
      deletedBy: user.userId,
      timestamp: new Date()
    });

    res.json({ message: 'Quiz deleted successfully', quizId });
  } catch (error) {
    console.error('Error deleting quiz:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Update existing quiz (teacher only)
export const updateQuizHandler: RequestHandler = (req, res) => {
  try {
    const user = (req as any).user;
    const { quizId } = req.params;

    if (user.role !== 'teacher') {
      return res.status(403).json({ error: 'Only teachers can update quizzes' });
    }

    const existingQuiz = mockDb.getQuizById(quizId);
    if (!existingQuiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }

    // Check if the teacher owns this quiz or allow any teacher for demo purposes
    // if (existingQuiz.createdBy !== user.userId) {
    //   return res.status(403).json({ error: 'You can only edit your own quizzes' });
    // }

    const { title, category, timeLimit, questions } = req.body;

    // Validate input
    if (!title || !category || !questions || !Array.isArray(questions)) {
      return res.status(400).json({ error: 'Invalid quiz data' });
    }

    if (questions.length === 0) {
      return res.status(400).json({ error: 'Quiz must have at least one question' });
    }

    // Update quiz object
    const updatedQuiz: Quiz = {
      ...existingQuiz,
      title: title.trim(),
      category,
      timeLimit: timeLimit || 5,
      questions: questions.map((q: any, index: number) => ({
        id: `q${index + 1}`,
        question: q.question.trim(),
        options: q.options.filter((opt: string) => opt.trim()),
        correctAnswer: q.correctAnswer
      }))
    };

    // Save updated quiz
    mockDb.updateQuiz(updatedQuiz);

    // Emit real-time update to all users
    const io = req.app.get('io');
    io.emit('quiz_updated', {
      quiz: {
        id: updatedQuiz.id,
        title: updatedQuiz.title,
        category: updatedQuiz.category,
        timeLimit: updatedQuiz.timeLimit,
        questionCount: updatedQuiz.questions.length
      },
      updatedBy: user.userId,
      timestamp: new Date()
    });

    res.json(updatedQuiz);
  } catch (error) {
    console.error('Error updating quiz:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Create new quiz (teacher only)
export const createQuizHandler: RequestHandler = (req, res) => {
  try {
    const user = (req as any).user;
    
    if (user.role !== 'teacher') {
      return res.status(403).json({ error: 'Only teachers can create quizzes' });
    }

    const { title, category, timeLimit, questions } = req.body;

    // Validate input
    if (!title || !category || !questions || !Array.isArray(questions)) {
      return res.status(400).json({ error: 'Invalid quiz data' });
    }

    if (questions.length === 0) {
      return res.status(400).json({ error: 'Quiz must have at least one question' });
    }

    // Create quiz object
    const quiz: Quiz = {
      id: mockDb.generateQuizId(),
      title: title.trim(),
      category,
      timeLimit: timeLimit || 5,
      createdBy: user.userId,
      createdAt: new Date(),
      questions: questions.map((q: any, index: number) => ({
        id: `q${index + 1}`,
        question: q.question.trim(),
        options: q.options.filter((opt: string) => opt.trim()),
        correctAnswer: q.correctAnswer
      }))
    };

    // Save quiz
    mockDb.addQuiz(quiz);

    // Emit real-time update to all users
    const io = req.app.get('io');
    io.emit('new_quiz_added', {
      quiz: {
        id: quiz.id,
        title: quiz.title,
        category: quiz.category,
        timeLimit: quiz.timeLimit,
        questionCount: quiz.questions.length
      },
      createdBy: user.userId,
      timestamp: new Date()
    });

    res.status(201).json(quiz);
  } catch (error) {
    console.error('Error creating quiz:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Submit quiz (student only)
export const submitQuizHandler: RequestHandler = (req, res) => {
  try {
    const user = (req as any).user;
    const { quizId, answers, timeSpent }: QuizSubmissionRequest = req.body;
    
    if (user.role !== 'student') {
      return res.status(403).json({ error: 'Only students can submit quizzes' });
    }

    // Get quiz
    const quiz = mockDb.getQuizById(quizId);
    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }

    // Calculate score
    let correctCount = 0;
    const correctAnswers: number[] = [];
    const questionResults: boolean[] = [];

    for (let i = 0; i < quiz.questions.length; i++) {
      const question = quiz.questions[i];
      const userAnswer = answers[i];
      const isCorrect = userAnswer === question.correctAnswer;

      if (isCorrect) {
        correctCount++;
      }

      // Store the correct answer index for each question
      correctAnswers.push(question.correctAnswer);
      // Store whether the user got this question right
      questionResults.push(isCorrect);
    }

    const score = Math.round((correctCount / quiz.questions.length) * 100);

    // Create attempt record
    const attempt: QuizAttempt = {
      id: mockDb.generateAttemptId(),
      studentId: user.userId,
      quizId,
      answers,
      score,
      completedAt: new Date(),
      timeSpent
    };

    // Save attempt
    mockDb.addAttempt(attempt);

    const response: QuizSubmissionResponse = {
      score,
      correctCount,
      totalQuestions: quiz.questions.length,
      correctAnswers,
      questionResults,
      attempt
    };

    res.json(response);
  } catch (error) {
    console.error('Error submitting quiz:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get student's quiz attempts
export const getStudentAttemptsHandler: RequestHandler = (req, res) => {
  try {
    const user = (req as any).user;
    
    if (user.role !== 'student') {
      return res.status(403).json({ error: 'Only students can access their attempts' });
    }

    const attempts = mockDb.getAttemptsByStudentId(user.userId);
    res.json(attempts);
  } catch (error) {
    console.error('Error fetching student attempts:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get all attempts (teacher only)
export const getAllAttemptsHandler: RequestHandler = (req, res) => {
  try {
    const user = (req as any).user;
    
    if (user.role !== 'teacher') {
      return res.status(403).json({ error: 'Only teachers can access all attempts' });
    }

    const attempts = mockDb.getAllAttempts();
    res.json(attempts);
  } catch (error) {
    console.error('Error fetching all attempts:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get all students (teacher only)
export const getAllStudentsHandler: RequestHandler = (req, res) => {
  try {
    const user = (req as any).user;
    
    if (user.role !== 'teacher') {
      return res.status(403).json({ error: 'Only teachers can access student list' });
    }

    const students = mockDb.getAllStudents();
    res.json(students);
  } catch (error) {
    console.error('Error fetching students:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
