import { Student, Teacher, Quiz, QuizAttempt, QUIZ_CATEGORIES } from '@shared/types';
import bcrypt from 'bcryptjs';

// Mock Students with realistic names and diverse backgrounds
export const mockStudents: Student[] = [
  { id: 'student_001', username: 'student001', role: 'student' as const, name: 'Emily Johnson', studentId: 'STU001' },
  { id: 'student_002', username: 'student002', role: 'student' as const, name: 'Marcus Chen', studentId: 'STU002' },
  { id: 'student_003', username: 'student003', role: 'student' as const, name: 'Sofia Rodriguez', studentId: 'STU003' },
  { id: 'student_004', username: 'student004', role: 'student' as const, name: 'David Thompson', studentId: 'STU004' },
  { id: 'student_005', username: 'student005', role: 'student' as const, name: 'Aisha Patel', studentId: 'STU005' },
  { id: 'student_006', username: 'student006', role: 'student' as const, name: 'James Williams', studentId: 'STU006' },
  { id: 'student_007', username: 'student007', role: 'student' as const, name: 'Maya Singh', studentId: 'STU007' },
  { id: 'student_008', username: 'student008', role: 'student' as const, name: 'Alexander Kim', studentId: 'STU008' },
  { id: 'student_009', username: 'student009', role: 'student' as const, name: 'Isabella Martinez', studentId: 'STU009' },
  { id: 'student_010', username: 'student010', role: 'student' as const, name: 'Ryan O\'Connor', studentId: 'STU010' },
  { id: 'student_011', username: 'student011', role: 'student' as const, name: 'Zoe Anderson', studentId: 'STU011' },
  { id: 'student_012', username: 'student012', role: 'student' as const, name: 'Mohammed Hassan', studentId: 'STU012' },
  { id: 'student_013', username: 'student013', role: 'student' as const, name: 'Grace Liu', studentId: 'STU013' },
  { id: 'student_014', username: 'student014', role: 'student' as const, name: 'Tyler Jackson', studentId: 'STU014' },
  { id: 'student_015', username: 'student015', role: 'student' as const, name: 'Sophia Kowalski', studentId: 'STU015' },
  { id: 'student_016', username: 'student016', role: 'student' as const, name: 'Daniel Brown', studentId: 'STU016' },
  { id: 'student_017', username: 'student017', role: 'student' as const, name: 'Aria Nguyen', studentId: 'STU017' },
  { id: 'student_018', username: 'student018', role: 'student' as const, name: 'Nathan Davis', studentId: 'STU018' },
  { id: 'student_019', username: 'student019', role: 'student' as const, name: 'Lily Thompson', studentId: 'STU019' },
  { id: 'student_020', username: 'student020', role: 'student' as const, name: 'Carlos Gutierrez', studentId: 'STU020' },
  { id: 'student_021', username: 'student021', role: 'student' as const, name: 'Hannah Wilson', studentId: 'STU021' },
  { id: 'student_022', username: 'student022', role: 'student' as const, name: 'Arjun Sharma', studentId: 'STU022' },
  { id: 'student_023', username: 'student023', role: 'student' as const, name: 'Chloe Adams', studentId: 'STU023' },
  { id: 'student_024', username: 'student024', role: 'student' as const, name: 'Ethan Lee', studentId: 'STU024' },
  { id: 'student_025', username: 'student025', role: 'student' as const, name: 'Amelia Garcia', studentId: 'STU025' },
  { id: 'student_026', username: 'student026', role: 'student' as const, name: 'Benjamin Clark', studentId: 'STU026' },
  { id: 'student_027', username: 'student027', role: 'student' as const, name: 'Priya Reddy', studentId: 'STU027' },
  { id: 'student_028', username: 'student028', role: 'student' as const, name: 'Joshua Miller', studentId: 'STU028' },
  { id: 'student_029', username: 'student029', role: 'student' as const, name: 'Emma Taylor', studentId: 'STU029' },
  { id: 'student_030', username: 'student030', role: 'student' as const, name: 'Kevin Wang', studentId: 'STU030' },
  { id: 'student_031', username: 'student031', role: 'student' as const, name: 'Olivia Moore', studentId: 'STU031' },
  { id: 'student_032', username: 'student032', role: 'student' as const, name: 'Ahmad Al-Rashid', studentId: 'STU032' },
  { id: 'student_033', username: 'student033', role: 'student' as const, name: 'Victoria Jones', studentId: 'STU033' },
  { id: 'student_034', username: 'student034', role: 'student' as const, name: 'Lucas Anderson', studentId: 'STU034' },
  { id: 'student_035', username: 'student035', role: 'student' as const, name: 'Samantha White', studentId: 'STU035' },
  { id: 'student_036', username: 'student036', role: 'student' as const, name: 'Diego Morales', studentId: 'STU036' },
  { id: 'student_037', username: 'student037', role: 'student' as const, name: 'Natalie Foster', studentId: 'STU037' },
  { id: 'student_038', username: 'student038', role: 'student' as const, name: 'Andrew Mitchell', studentId: 'STU038' },
  { id: 'student_039', username: 'student039', role: 'student' as const, name: 'Jasmine Powell', studentId: 'STU039' },
  { id: 'student_040', username: 'student040', role: 'student' as const, name: 'Connor Roberts', studentId: 'STU040' },
  { id: 'student_041', username: 'student041', role: 'student' as const, name: 'Leah Cooper', studentId: 'STU041' },
  { id: 'student_042', username: 'student042', role: 'student' as const, name: 'Ibrahim Ali', studentId: 'STU042' },
  { id: 'student_043', username: 'student043', role: 'student' as const, name: 'Rachel Green', studentId: 'STU043' },
  { id: 'student_044', username: 'student044', role: 'student' as const, name: 'Mason Turner', studentId: 'STU044' },
  { id: 'student_045', username: 'student045', role: 'student' as const, name: 'Aaliyah Brooks', studentId: 'STU045' },
  { id: 'student_046', username: 'student046', role: 'student' as const, name: 'Sebastian Reed', studentId: 'STU046' },
  { id: 'student_047', username: 'student047', role: 'student' as const, name: 'Megan Phillips', studentId: 'STU047' },
  { id: 'student_048', username: 'student048', role: 'student' as const, name: 'Julian Torres', studentId: 'STU048' },
  { id: 'student_049', username: 'student049', role: 'student' as const, name: 'Kaitlyn Hughes', studentId: 'STU049' },
  { id: 'student_050', username: 'student050', role: 'student' as const, name: 'Gabriel Evans', studentId: 'STU050' },
  { id: 'student_051', username: 'student051', role: 'student' as const, name: 'Fatima Okafor', studentId: 'STU051' },
  { id: 'student_052', username: 'student052', role: 'student' as const, name: 'Christian Bailey', studentId: 'STU052' },
  { id: 'student_053', username: 'student053', role: 'student' as const, name: 'Stephanie Collins', studentId: 'STU053' },
  { id: 'student_054', username: 'student054', role: 'student' as const, name: 'Xavier Richardson', studentId: 'STU054' },
  { id: 'student_055', username: 'student055', role: 'student' as const, name: 'Taylor Ward', studentId: 'STU055' },
  { id: 'student_056', username: 'student056', role: 'student' as const, name: 'Nicholas Hall', studentId: 'STU056' },
  { id: 'student_057', username: 'student057', role: 'student' as const, name: 'Allison Price', studentId: 'STU057' },
  { id: 'student_058', username: 'student058', role: 'student' as const, name: 'Isaac Murphy', studentId: 'STU058' },
  { id: 'student_059', username: 'student059', role: 'student' as const, name: 'Haley Bennett', studentId: 'STU059' },
  { id: 'student_060', username: 'student060', role: 'student' as const, name: 'Adrian Scott', studentId: 'STU060' }
];

// Mock Teachers
export const mockTeachers: Teacher[] = [
  {
    id: 'teacher_001',
    username: 'teacher1',
    role: 'teacher' as const,
    name: 'Dr. Jane Smith',
  },
  {
    id: 'teacher_002',
    username: 'admin',
    role: 'teacher' as const,
    name: 'Prof. John Doe',
  }
];

// Mock Quizzes - More comprehensive coverage
export const mockQuizzes: Quiz[] = [
  // Mathematics
  {
    id: 'quiz_001',
    title: 'Basic Algebra',
    category: 'Mathematics',
    timeLimit: 5,
    createdBy: 'teacher_001',
    createdAt: new Date('2024-01-15'),
    questions: [
      {
        id: 'q1',
        question: 'What is the value of x if 2x + 5 = 15?',
        options: ['5', '10', '7.5', '20'],
        correctAnswer: 0
      },
      {
        id: 'q2',
        question: 'Simplify: 3(x + 4) - 2x',
        options: ['x + 12', '5x + 12', 'x + 4', '3x + 2'],
        correctAnswer: 0
      },
      {
        id: 'q3',
        question: 'What is the slope of the line y = 2x + 3?',
        options: ['2', '3', '2x', '5'],
        correctAnswer: 0
      },
      {
        id: 'q4',
        question: 'If f(x) = x² + 2x, what is f(3)?',
        options: ['9', '15', '11', '6'],
        correctAnswer: 1
      },
      {
        id: 'q5',
        question: 'Factor: x² - 9',
        options: ['(x-3)(x-3)', '(x+3)(x+3)', '(x-3)(x+3)', 'Cannot be factored'],
        correctAnswer: 2
      },
      {
        id: 'q6',
        question: 'What is 25% of 80?',
        options: ['20', '25', '15', '30'],
        correctAnswer: 0
      },
      {
        id: 'q7',
        question: 'Solve: 3x - 7 = 2x + 5',
        options: ['x = 12', 'x = 6', 'x = 2', 'x = -2'],
        correctAnswer: 0
      },
      {
        id: 'q8',
        question: 'What is the area of a rectangle with length 8 and width 5?',
        options: ['40', '26', '13', '15'],
        correctAnswer: 0
      },
      {
        id: 'q9',
        question: 'Convert to decimal: 3/4',
        options: ['0.75', '0.25', '1.33', '0.34'],
        correctAnswer: 0
      },
      {
        id: 'q10',
        question: 'What is the square root of 64?',
        options: ['8', '6', '4', '32'],
        correctAnswer: 0
      }
    ]
  },

  {
    id: 'quiz_002',
    title: 'Geometry Basics',
    category: 'Mathematics',
    timeLimit: 5,
    createdBy: 'teacher_001',
    createdAt: new Date('2024-01-20'),
    questions: [
      {
        id: 'q1',
        question: 'What is the sum of angles in a triangle?',
        options: ['90°', '180°', '270°', '360°'],
        correctAnswer: 1
      },
      {
        id: 'q2',
        question: 'What is the area of a circle with radius 5?',
        options: ['25π', '10π', '5π', '50π'],
        correctAnswer: 0
      },
      {
        id: 'q3',
        question: 'In a right triangle, what is the longest side called?',
        options: ['Adjacent', 'Opposite', 'Hypotenuse', 'Base'],
        correctAnswer: 2
      },
      {
        id: 'q4',
        question: 'How many sides does a hexagon have?',
        options: ['5', '6', '7', '8'],
        correctAnswer: 1
      },
      {
        id: 'q5',
        question: 'What is the volume of a cube with side length 3?',
        options: ['9', '18', '27', '81'],
        correctAnswer: 2
      },
      {
        id: 'q6',
        question: 'Two parallel lines are cut by a transversal. Corresponding angles are:',
        options: ['Equal', 'Supplementary', 'Complementary', 'Opposite'],
        correctAnswer: 0
      },
      {
        id: 'q7',
        question: 'What is the perimeter of a rectangle with length 6 and width 4?',
        options: ['10', '20', '24', '12'],
        correctAnswer: 1
      },
      {
        id: 'q8',
        question: 'An isosceles triangle has:',
        options: ['All equal sides', 'Two equal sides', 'No equal sides', 'Three different angles'],
        correctAnswer: 1
      },
      {
        id: 'q9',
        question: 'What is the circumference of a circle with diameter 10?',
        options: ['10π', '20π', '5π', '100π'],
        correctAnswer: 0
      },
      {
        id: 'q10',
        question: 'In a parallelogram, opposite angles are:',
        options: ['Equal', 'Supplementary', 'Complementary', 'Right angles'],
        correctAnswer: 0
      }
    ]
  },
  
  // Science
  {
    id: 'quiz_003',
    title: 'Basic Chemistry',
    category: 'Science',
    timeLimit: 5,
    createdBy: 'teacher_001',
    createdAt: new Date('2024-01-16'),
    questions: [
      {
        id: 'q1',
        question: 'What is the chemical symbol for water?',
        options: ['H2O', 'HO2', 'H2O2', 'OH2'],
        correctAnswer: 0
      },
      {
        id: 'q2',
        question: 'How many electrons does a neutral carbon atom have?',
        options: ['6', '12', '14', '8'],
        correctAnswer: 0
      },
      {
        id: 'q3',
        question: 'What is the pH of pure water?',
        options: ['7', '0', '14', '1'],
        correctAnswer: 0
      },
      {
        id: 'q4',
        question: 'Which gas makes up most of Earth\'s atmosphere?',
        options: ['Oxygen', 'Nitrogen', 'Carbon Dioxide', 'Hydrogen'],
        correctAnswer: 1
      },
      {
        id: 'q5',
        question: 'What is the chemical formula for salt?',
        options: ['NaCl', 'CaCl2', 'KCl', 'MgCl2'],
        correctAnswer: 0
      },
      {
        id: 'q6',
        question: 'How many protons does hydrogen have?',
        options: ['1', '2', '0', '3'],
        correctAnswer: 0
      },
      {
        id: 'q7',
        question: 'What state of matter has a definite volume but no definite shape?',
        options: ['Solid', 'Liquid', 'Gas', 'Plasma'],
        correctAnswer: 1
      },
      {
        id: 'q8',
        question: 'What is the lightest element?',
        options: ['Helium', 'Hydrogen', 'Lithium', 'Carbon'],
        correctAnswer: 1
      },
      {
        id: 'q9',
        question: 'What type of bond holds water molecules together?',
        options: ['Ionic', 'Covalent', 'Metallic', 'Van der Waals'],
        correctAnswer: 1
      },
      {
        id: 'q10',
        question: 'What is the process called when a solid turns directly into a gas?',
        options: ['Melting', 'Evaporation', 'Sublimation', 'Condensation'],
        correctAnswer: 2
      }
    ]
  },

  {
    id: 'quiz_004',
    title: 'Physics Fundamentals',
    category: 'Physics',
    timeLimit: 5,
    createdBy: 'teacher_002',
    createdAt: new Date('2024-01-18'),
    questions: [
      {
        id: 'q1',
        question: 'What is the formula for force?',
        options: ['F = ma', 'F = mv', 'F = mgh', 'F = mc²'],
        correctAnswer: 0
      },
      {
        id: 'q2',
        question: 'What is the speed of light in vacuum?',
        options: ['3 × 10⁸ m/s', '3 × 10⁶ m/s', '3 × 10¹⁰ m/s', '3 × 10⁴ m/s'],
        correctAnswer: 0
      },
      {
        id: 'q3',
        question: 'What is the unit of electric current?',
        options: ['Volt', 'Ampere', 'Ohm', 'Watt'],
        correctAnswer: 1
      },
      {
        id: 'q4',
        question: 'What law states that energy cannot be created or destroyed?',
        options: ['Newton\'s First Law', 'Conservation of Energy', 'Ohm\'s Law', 'Hooke\'s Law'],
        correctAnswer: 1
      },
      {
        id: 'q5',
        question: 'What is the acceleration due to gravity on Earth?',
        options: ['9.8 m/s²', '10 m/s²', '8.9 m/s²', '11 m/s²'],
        correctAnswer: 0
      },
      {
        id: 'q6',
        question: 'What type of lens is used to correct nearsightedness?',
        options: ['Convex', 'Concave', 'Bifocal', 'Prismatic'],
        correctAnswer: 1
      },
      {
        id: 'q7',
        question: 'What is the SI unit of power?',
        options: ['Joule', 'Newton', 'Watt', 'Pascal'],
        correctAnswer: 2
      },
      {
        id: 'q8',
        question: 'What happens to the resistance of a conductor when temperature increases?',
        options: ['Increases', 'Decreases', 'Remains same', 'Becomes zero'],
        correctAnswer: 0
      },
      {
        id: 'q9',
        question: 'What is the frequency of AC current in most countries?',
        options: ['50 Hz', '60 Hz', '100 Hz', '120 Hz'],
        correctAnswer: 0
      },
      {
        id: 'q10',
        question: 'What type of wave is sound?',
        options: ['Transverse', 'Longitudinal', 'Electromagnetic', 'Standing'],
        correctAnswer: 1
      }
    ]
  },

  // History
  {
    id: 'quiz_005',
    title: 'World War II',
    category: 'History',
    timeLimit: 5,
    createdBy: 'teacher_002',
    createdAt: new Date('2024-01-17'),
    questions: [
      {
        id: 'q1',
        question: 'In which year did World War II begin?',
        options: ['1939', '1940', '1941', '1938'],
        correctAnswer: 0
      },
      {
        id: 'q2',
        question: 'Which country was NOT part of the Axis powers?',
        options: ['Germany', 'Japan', 'Italy', 'France'],
        correctAnswer: 3
      },
      {
        id: 'q3',
        question: 'What was the code name for the D-Day invasion?',
        options: ['Operation Barbarossa', 'Operation Overlord', 'Operation Market Garden', 'Operation Torch'],
        correctAnswer: 1
      },
      {
        id: 'q4',
        question: 'Which battle is considered the turning point in the Pacific Theater?',
        options: ['Pearl Harbor', 'Midway', 'Guadalcanal', 'Iwo Jima'],
        correctAnswer: 1
      },
      {
        id: 'q5',
        question: 'Who was the British Prime Minister during most of WWII?',
        options: ['Neville Chamberlain', 'Winston Churchill', 'Clement Attlee', 'Stanley Baldwin'],
        correctAnswer: 1
      },
      {
        id: 'q6',
        question: 'When did the United States enter WWII?',
        options: ['1939', '1940', '1941', '1942'],
        correctAnswer: 2
      },
      {
        id: 'q7',
        question: 'What was the Holocaust?',
        options: ['A battle', 'A genocide', 'A treaty', 'A weapon'],
        correctAnswer: 1
      },
      {
        id: 'q8',
        question: 'Which two cities were hit by atomic bombs?',
        options: ['Tokyo and Kyoto', 'Hiroshima and Nagasaki', 'Osaka and Kobe', 'Yokohama and Sendai'],
        correctAnswer: 1
      },
      {
        id: 'q9',
        question: 'When did WWII end in Europe?',
        options: ['May 8, 1945', 'August 15, 1945', 'September 2, 1945', 'April 30, 1945'],
        correctAnswer: 0
      },
      {
        id: 'q10',
        question: 'What was the Eastern Front?',
        options: ['Germany vs Britain', 'Germany vs Soviet Union', 'Japan vs China', 'Italy vs Greece'],
        correctAnswer: 1
      }
    ]
  },

  // Geography
  {
    id: 'quiz_006',
    title: 'World Capitals',
    category: 'Geography',
    timeLimit: 5,
    createdBy: 'teacher_001',
    createdAt: new Date('2024-01-22'),
    questions: [
      {
        id: 'q1',
        question: 'What is the capital of Australia?',
        options: ['Sydney', 'Melbourne', 'Canberra', 'Perth'],
        correctAnswer: 2
      },
      {
        id: 'q2',
        question: 'Which is the largest continent by land area?',
        options: ['Africa', 'Asia', 'North America', 'Europe'],
        correctAnswer: 1
      },
      {
        id: 'q3',
        question: 'What is the longest river in the world?',
        options: ['Amazon', 'Nile', 'Mississippi', 'Yangtze'],
        correctAnswer: 1
      },
      {
        id: 'q4',
        question: 'Which mountain range contains Mount Everest?',
        options: ['Andes', 'Rocky Mountains', 'Himalayas', 'Alps'],
        correctAnswer: 2
      },
      {
        id: 'q5',
        question: 'What is the smallest country in the world?',
        options: ['Monaco', 'Nauru', 'Vatican City', 'San Marino'],
        correctAnswer: 2
      },
      {
        id: 'q6',
        question: 'Which ocean is the largest?',
        options: ['Atlantic', 'Pacific', 'Indian', 'Arctic'],
        correctAnswer: 1
      },
      {
        id: 'q7',
        question: 'What is the capital of Canada?',
        options: ['Toronto', 'Vancouver', 'Montreal', 'Ottawa'],
        correctAnswer: 3
      },
      {
        id: 'q8',
        question: 'Which desert is the largest in the world?',
        options: ['Sahara', 'Gobi', 'Antarctica', 'Arabian'],
        correctAnswer: 2
      },
      {
        id: 'q9',
        question: 'What is the deepest point on Earth?',
        options: ['Dead Sea', 'Mariana Trench', 'Grand Canyon', 'Lake Baikal'],
        correctAnswer: 1
      },
      {
        id: 'q10',
        question: 'Which country has the most time zones?',
        options: ['Russia', 'United States', 'China', 'Australia'],
        correctAnswer: 0
      }
    ]
  },

  // Literature
  {
    id: 'quiz_007',
    title: 'Classic Literature',
    category: 'Literature',
    timeLimit: 5,
    createdBy: 'teacher_002',
    createdAt: new Date('2024-01-24'),
    questions: [
      {
        id: 'q1',
        question: 'Who wrote "To Kill a Mockingbird"?',
        options: ['Harper Lee', 'Mark Twain', 'Ernest Hemingway', 'F. Scott Fitzgerald'],
        correctAnswer: 0
      },
      {
        id: 'q2',
        question: 'In which city is Shakespeare\'s "Romeo and Juliet" set?',
        options: ['Venice', 'Florence', 'Verona', 'Rome'],
        correctAnswer: 2
      },
      {
        id: 'q3',
        question: 'Who wrote "1984"?',
        options: ['Aldous Huxley', 'George Orwell', 'Ray Bradbury', 'Kurt Vonnegut'],
        correctAnswer: 1
      },
      {
        id: 'q4',
        question: 'What is the first book in the Harry Potter series?',
        options: ['Chamber of Secrets', 'Philosopher\'s Stone', 'Prisoner of Azkaban', 'Goblet of Fire'],
        correctAnswer: 1
      },
      {
        id: 'q5',
        question: 'Who wrote "Pride and Prejudice"?',
        options: ['Charlotte Brontë', 'Emily Brontë', 'Jane Austen', 'George Eliot'],
        correctAnswer: 2
      },
      {
        id: 'q6',
        question: 'In "The Great Gatsby", what is the narrator\'s name?',
        options: ['Jay Gatsby', 'Tom Buchanan', 'Nick Carraway', 'George Wilson'],
        correctAnswer: 2
      },
      {
        id: 'q7',
        question: 'Who wrote "One Hundred Years of Solitude"?',
        options: ['Gabriel García Márquez', 'Isabel Allende', 'Mario Vargas Llosa', 'Pablo Neruda'],
        correctAnswer: 0
      },
      {
        id: 'q8',
        question: 'What is the opening line of "A Tale of Two Cities"?',
        options: ['"Call me Ishmael"', '"It was the best of times..."', '"In a hole in the ground..."', '"Last night I dreamt..."'],
        correctAnswer: 1
      },
      {
        id: 'q9',
        question: 'Who wrote "The Catcher in the Rye"?',
        options: ['J.D. Salinger', 'John Steinbeck', 'William Faulkner', 'Jack Kerouac'],
        correctAnswer: 0
      },
      {
        id: 'q10',
        question: 'In "Lord of the Flies", what do the boys use to start a fire?',
        options: ['Matches', 'Flint', 'Piggy\'s glasses', 'Sticks'],
        correctAnswer: 2
      }
    ]
  },

  // Computer Science
  {
    id: 'quiz_008',
    title: 'Programming Fundamentals',
    category: 'Computer Science',
    timeLimit: 5,
    createdBy: 'teacher_001',
    createdAt: new Date('2024-01-18'),
    questions: [
      {
        id: 'q1',
        question: 'What does CPU stand for?',
        options: ['Central Processing Unit', 'Computer Processing Unit', 'Central Program Unit', 'Control Processing Unit'],
        correctAnswer: 0
      },
      {
        id: 'q2',
        question: 'Which data structure follows LIFO principle?',
        options: ['Queue', 'Stack', 'Array', 'Tree'],
        correctAnswer: 1
      },
      {
        id: 'q3',
        question: 'What is the time complexity of binary search?',
        options: ['O(n)', 'O(log n)', 'O(n²)', 'O(1)'],
        correctAnswer: 1
      },
      {
        id: 'q4',
        question: 'Which programming paradigm does JavaScript primarily follow?',
        options: ['Object-oriented', 'Functional', 'Multi-paradigm', 'Procedural'],
        correctAnswer: 2
      },
      {
        id: 'q5',
        question: 'What does API stand for?',
        options: ['Application Programming Interface', 'Advanced Programming Interface', 'Application Program Integration', 'Advanced Program Integration'],
        correctAnswer: 0
      },
      {
        id: 'q6',
        question: 'Which symbol is used for comments in Python?',
        options: ['//', '#', '/*', '<!--'],
        correctAnswer: 1
      },
      {
        id: 'q7',
        question: 'What is recursion?',
        options: ['A loop', 'A function calling itself', 'An error', 'A data type'],
        correctAnswer: 1
      },
      {
        id: 'q8',
        question: 'Which protocol is used for secure web browsing?',
        options: ['HTTP', 'HTTPS', 'FTP', 'SMTP'],
        correctAnswer: 1
      },
      {
        id: 'q9',
        question: 'What does SQL stand for?',
        options: ['Standard Query Language', 'Structured Query Language', 'Simple Query Language', 'System Query Language'],
        correctAnswer: 1
      },
      {
        id: 'q10',
        question: 'Which sorting algorithm has the best average-case time complexity?',
        options: ['Bubble Sort', 'Selection Sort', 'Quick Sort', 'Insertion Sort'],
        correctAnswer: 2
      }
    ]
  },

  // Biology
  {
    id: 'quiz_009',
    title: 'Cell Biology',
    category: 'Biology',
    timeLimit: 5,
    createdBy: 'teacher_002',
    createdAt: new Date('2024-01-25'),
    questions: [
      {
        id: 'q1',
        question: 'What is the powerhouse of the cell?',
        options: ['Nucleus', 'Mitochondria', 'Ribosome', 'Golgi apparatus'],
        correctAnswer: 1
      },
      {
        id: 'q2',
        question: 'What process do plants use to make food?',
        options: ['Respiration', 'Photosynthesis', 'Transpiration', 'Osmosis'],
        correctAnswer: 1
      },
      {
        id: 'q3',
        question: 'What is DNA?',
        options: ['Deoxyribonucleic acid', 'Dinitrogen acid', 'Diacetic acid', 'Dichromatic acid'],
        correctAnswer: 0
      },
      {
        id: 'q4',
        question: 'How many chambers does a human heart have?',
        options: ['2', '3', '4', '5'],
        correctAnswer: 2
      },
      {
        id: 'q5',
        question: 'What is the largest organ in the human body?',
        options: ['Liver', 'Brain', 'Skin', 'Lungs'],
        correctAnswer: 2
      },
      {
        id: 'q6',
        question: 'What type of blood cells fight infection?',
        options: ['Red blood cells', 'White blood cells', 'Platelets', 'Plasma'],
        correctAnswer: 1
      },
      {
        id: 'q7',
        question: 'What is the basic unit of life?',
        options: ['Atom', 'Molecule', 'Cell', 'Tissue'],
        correctAnswer: 2
      },
      {
        id: 'q8',
        question: 'How many bones are in the adult human body?',
        options: ['206', '208', '210', '212'],
        correctAnswer: 0
      },
      {
        id: 'q9',
        question: 'What gas do plants absorb from the atmosphere during photosynthesis?',
        options: ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Hydrogen'],
        correctAnswer: 2
      },
      {
        id: 'q10',
        question: 'What is the function of ribosomes?',
        options: ['Energy production', 'Protein synthesis', 'Waste removal', 'Cell division'],
        correctAnswer: 1
      }
    ]
  },

  // General Knowledge
  {
    id: 'quiz_010',
    title: 'World Facts',
    category: 'General Knowledge',
    timeLimit: 5,
    createdBy: 'teacher_001',
    createdAt: new Date('2024-01-26'),
    questions: [
      {
        id: 'q1',
        question: 'Which planet is known as the Red Planet?',
        options: ['Venus', 'Mars', 'Jupiter', 'Saturn'],
        correctAnswer: 1
      },
      {
        id: 'q2',
        question: 'What is the hardest natural substance on Earth?',
        options: ['Gold', 'Iron', 'Diamond', 'Platinum'],
        correctAnswer: 2
      },
      {
        id: 'q3',
        question: 'How many continents are there?',
        options: ['5', '6', '7', '8'],
        correctAnswer: 2
      },
      {
        id: 'q4',
        question: 'What is the largest mammal in the world?',
        options: ['African Elephant', 'Blue Whale', 'Giraffe', 'Polar Bear'],
        correctAnswer: 1
      },
      {
        id: 'q5',
        question: 'In which year did the Titanic sink?',
        options: ['1910', '1911', '1912', '1913'],
        correctAnswer: 2
      },
      {
        id: 'q6',
        question: 'What is the currency of Japan?',
        options: ['Yuan', 'Won', 'Yen', 'Rupee'],
        correctAnswer: 2
      },
      {
        id: 'q7',
        question: 'Who painted the Mona Lisa?',
        options: ['Vincent van Gogh', 'Pablo Picasso', 'Leonardo da Vinci', 'Michelangelo'],
        correctAnswer: 2
      },
      {
        id: 'q8',
        question: 'What is the fastest land animal?',
        options: ['Lion', 'Cheetah', 'Leopard', 'Gazelle'],
        correctAnswer: 1
      },
      {
        id: 'q9',
        question: 'Which is the smallest planet in our solar system?',
        options: ['Mercury', 'Venus', 'Mars', 'Pluto'],
        correctAnswer: 0
      },
      {
        id: 'q10',
        question: 'What does "www" stand for?',
        options: ['World Wide Web', 'World Wide Wire', 'Web Wide World', 'Wide World Web'],
        correctAnswer: 0
      }
    ]
  }
];

// User credentials with hashed passwords - Updated for all 60 students
const generateCredentials = () => {
  const credentials = new Map();
  
  // Add credentials for all 60 students (both username formats)
  mockStudents.forEach((student, index) => {
    const studentNumber = (index + 1).toString().padStart(3, '0');
    // Format 1: student001, student002, etc.
    credentials.set(`student${studentNumber}`, { 
      hashedPassword: bcrypt.hashSync('password123', 10), 
      userId: student.id 
    });
    // Format 2: student1, student2, etc.
    credentials.set(`student${index + 1}`, { 
      hashedPassword: bcrypt.hashSync('password123', 10), 
      userId: student.id 
    });
  });
  
  // Teachers
  credentials.set('teacher1', { hashedPassword: bcrypt.hashSync('admin123', 10), userId: 'teacher_001' });
  credentials.set('admin', { hashedPassword: bcrypt.hashSync('admin123', 10), userId: 'teacher_002' });
  
  return credentials;
};

export const userCredentials = generateCredentials();

// Generate realistic quiz attempts
const generateQuizAttempts = (): QuizAttempt[] => {
  const attempts: QuizAttempt[] = [];
  const quizIds = mockQuizzes.map(q => q.id);
  
  // Generate attempts for random students and quizzes
  for (let i = 0; i < 350; i++) {
    const studentIndex = Math.floor(Math.random() * 60);
    const student = mockStudents[studentIndex];
    const quizId = quizIds[Math.floor(Math.random() * quizIds.length)];
    const quiz = mockQuizzes.find(q => q.id === quizId)!;
    
    // Generate realistic answers (mix of correct and incorrect)
    const answers: number[] = [];
    let correctCount = 0;
    
    for (let j = 0; j < quiz.questions.length; j++) {
      const correctAnswer = quiz.questions[j].correctAnswer;
      // 60-85% chance of getting it right based on difficulty
      const successRate = Math.random() > 0.25 ? 0.7 : 0.5;
      
      if (Math.random() < successRate) {
        answers.push(correctAnswer);
        correctCount++;
      } else {
        // Choose a random wrong answer
        let wrongAnswer;
        do {
          wrongAnswer = Math.floor(Math.random() * quiz.questions[j].options.length);
        } while (wrongAnswer === correctAnswer);
        answers.push(wrongAnswer);
      }
    }
    
    const score = Math.round((correctCount / quiz.questions.length) * 100);
    
    // Random time spent (3-8 minutes)
    const timeSpent = Math.floor(Math.random() * 300) + 180; // 180-480 seconds
    
    // Random dates within the last month
    const daysAgo = Math.floor(Math.random() * 30);
    const completedAt = new Date();
    completedAt.setDate(completedAt.getDate() - daysAgo);
    
    attempts.push({
      id: `attempt_${i + 1}`,
      studentId: student.id,
      quizId,
      answers,
      score,
      completedAt,
      timeSpent
    });
  }
  
  return attempts;
};

// Mock Quiz Attempts with realistic data
export const mockQuizAttempts: QuizAttempt[] = generateQuizAttempts();

// In-memory database simulation
export class MockDatabase {
  private students = new Map(mockStudents.map(s => [s.id, s]));
  private teachers = new Map(mockTeachers.map(t => [t.id, t]));
  private quizzes = new Map(mockQuizzes.map(q => [q.id, q]));
  private attempts = new Map(mockQuizAttempts.map(a => [a.id, a]));
  private credentials = userCredentials;

  // Authentication
  findUserByCredentials(username: string, role: 'student' | 'teacher') {
    const creds = this.credentials.get(username);
    if (!creds) return null;

    const user = role === 'student' 
      ? this.students.get(creds.userId)
      : this.teachers.get(creds.userId);
    
    return user && { user, hashedPassword: creds.hashedPassword };
  }

  // Students
  getAllStudents(): Student[] {
    return Array.from(this.students.values()).sort((a, b) => a.studentId.localeCompare(b.studentId));
  }

  getStudentById(id: string): Student | undefined {
    return this.students.get(id);
  }

  // Teachers
  getTeacherById(id: string): Teacher | undefined {
    return this.teachers.get(id);
  }

  // Quizzes
  getAllQuizzes(): Quiz[] {
    return Array.from(this.quizzes.values());
  }

  getQuizById(id: string): Quiz | undefined {
    return this.quizzes.get(id);
  }

  addQuiz(quiz: Quiz): void {
    this.quizzes.set(quiz.id, quiz);
  }

  updateQuiz(quiz: Quiz): void {
    this.quizzes.set(quiz.id, quiz);
  }

  deleteQuiz(quizId: string): boolean {
    return this.quizzes.delete(quizId);
  }

  // Quiz Attempts
  getAttemptsByStudentId(studentId: string): QuizAttempt[] {
    return Array.from(this.attempts.values()).filter(a => a.studentId === studentId);
  }

  getAllAttempts(): QuizAttempt[] {
    return Array.from(this.attempts.values());
  }

  addAttempt(attempt: QuizAttempt): void {
    this.attempts.set(attempt.id, attempt);
  }

  deleteAttemptsByQuizId(quizId: string): void {
    for (const [attemptId, attempt] of this.attempts.entries()) {
      if (attempt.quizId === quizId) {
        this.attempts.delete(attemptId);
      }
    }
  }

  // Generate new IDs
  generateAttemptId(): string {
    return `attempt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  generateQuizId(): string {
    return `quiz_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

export const mockDb = new MockDatabase();
