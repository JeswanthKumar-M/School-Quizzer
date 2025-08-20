import express from "express";
import { createServer as createHttpServer } from "http";
import { Server as SocketIOServer } from "socket.io";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

// Route handlers
import { loginHandler, authenticateToken, requireRole } from "./routes/auth";
import {
  getAllQuizzesHandler,
  getQuizByIdHandler,
  createQuizHandler,
  updateQuizHandler,
  deleteQuizHandler,
  submitQuizHandler,
  getStudentAttemptsHandler,
  getAllAttemptsHandler,
  getAllStudentsHandler
} from "./routes/quiz";


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createServer() {
  const app = express();
  const httpServer = createHttpServer(app);
  
  // Initialize Socket.IO
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  // Middleware
  app.use(cors());
  app.use(express.json());


  // Socket.IO connection handling
  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    socket.on('join_role', (role) => {
      socket.join(role);
      console.log(`User ${socket.id} joined ${role} room`);
    });

    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
    });
  });

  // Store io instance for use in routes
  app.set('io', io);

  // Authentication routes
  app.post("/api/auth/login", loginHandler);

  // Public quiz routes
  app.get("/api/quizzes", getAllQuizzesHandler);
  app.get("/api/quizzes/:quizId", getQuizByIdHandler);

  // Student routes (protected)
  app.post("/api/quiz/submit", authenticateToken, requireRole('student'), (req, res) => {
    submitQuizHandler(req, res);
    
    // Emit real-time update to teachers when a quiz is submitted
    const io = app.get('io');
    io.to('teacher').emit('quiz_submitted', {
      studentId: (req as any).user.userId,
      quizId: req.body.quizId,
      timestamp: new Date()
    });
  });
  
  app.get("/api/student/attempts", authenticateToken, requireRole('student'), getStudentAttemptsHandler);

  // Teacher routes (protected)
  app.get("/api/teacher/students", authenticateToken, requireRole('teacher'), getAllStudentsHandler);
  app.get("/api/teacher/attempts", authenticateToken, requireRole('teacher'), getAllAttemptsHandler);
  app.post("/api/teacher/quiz/create", authenticateToken, requireRole('teacher'), createQuizHandler);
  app.put("/api/teacher/quiz/:quizId/edit", authenticateToken, requireRole('teacher'), updateQuizHandler);
  app.delete("/api/teacher/quiz/:quizId/delete", authenticateToken, requireRole('teacher'), deleteQuizHandler);

  // Example demo route (legacy)
  app.get("/api/demo", (req, res) => {
    res.json({ message: "School Quizzer API is running!" });
  });

  // Ping route
  app.get("/api/ping", (req, res) => {
    res.json({ message: "pong" });
  });

  // Note: In development, Vite handles SPA routing

  return { app, httpServer, io };
}

// // Development server
// if (import.meta.url === `file://${process.argv[1]}`) {
//   const PORT = process.env.PORT || 8080;
//   const { httpServer } = createServer();
  
//   httpServer.listen(PORT, () => {
//     console.log(`🚀 Server running on http://localhost:${PORT}`);
//     console.log(`📚 ster Interactive Quiz App`);
//     console.log(`👨‍🎓 Student login: student001 / password123`);
//     console.log(`👩‍🏫 Teacher login: teacher1 / admin123`);
//   });
// }
