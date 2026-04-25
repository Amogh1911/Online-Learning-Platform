export interface User {
  id: string;
  email: string;
  name: string;
  role: 'student' | 'instructor';
  enrolledCourses: string[];
  createdAt: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  instructor: string;
  instructorName: string;
  thumbnail: string;
  category: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  lessons: Lesson[];
  enrolledStudents: string[];
  createdAt: string;
}

export interface Lesson {
  id: string;
  title: string;
  content: string;
  videoUrl?: string;
  duration: number;
  order: number;
}

export interface Progress {
  userId: string;
  courseId: string;
  completedLessons: string[];
  lastAccessed: string;
}

// New types for Quizzes & Assessments
export interface QuizQuestion {
  id: string;
  type: 'multiple-choice' | 'short-answer' | 'essay' | 'true-false';
  question: string;
  options?: string[]; // for multiple choice
  correctAnswer?: string; // answer key
  points: number;
  order: number;
}

export interface Quiz {
  id: string;
  courseId: string;
  lessonId?: string; // optional, can be course-level
  title: string;
  description: string;
  questions: QuizQuestion[];
  passingScore: number; // percentage (0-100)
  totalPoints: number;
  allowRetakes: boolean;
  timeLimit?: number; // minutes
  showAnswers: boolean;
  createdAt: string;
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  userId: string;
  courseId: string;
  answers: { questionId: string; answer: string }[];
  score: number;
  passed: boolean;
  timeSpent: number; // seconds
  attemptNumber: number;
  submittedAt: string;
}

// New types for Assignments & Projects
export interface RubricItem {
  id: string;
  criteria: string;
  maxPoints: number;
  levels: { level: string; description: string; points: number }[];
}

export interface Assignment {
  id: string;
  courseId: string;
  title: string;
  description: string;
  instructions: string;
  rubric: RubricItem[];
  dueDate: string;
  weight: number; // percentage toward final grade
  fileTypesAllowed?: string[]; // ['pdf', 'docx', 'zip']
  maxFileSize?: number; // bytes
  createdAt: string;
  updatedAt: string;
}

export interface Submission {
  id: string;
  assignmentId: string;
  userId: string;
  courseId: string;
  submissionContent: {
    text?: string;
    fileUrls?: string[];
  };
  submittedAt: string;
  status: 'draft' | 'submitted' | 'graded';
  lateSubmission: boolean;
}

export interface AssignmentGrade {
  id: string;
  submissionId: string;
  assignmentId: string;
  userId: string;
  instructorId: string;
  score: number;
  totalPoints: number;
  rubricScores: { rubricItemId: string; points: number }[];
  feedback: string;
  gradedAt: string;
}

export interface Project {
  id: string;
  courseId: string;
  title: string;
  description: string;
  milestones: Milestone[];
  teams?: TeamStructure[];
  dueDate: string;
  createdAt: string;
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  deliverables: string[];
}

export interface TeamStructure {
  id: string;
  name: string;
  members: string[]; // user IDs
  projectId: string;
}

// New types for Discussion Forums
export interface DiscussionForum {
  id: string;
  courseId: string;
  lessonId?: string; // optional, can be course-level
  title: string;
  description: string;
  isActive: boolean;
  createdAt: string;
}

export interface DiscussionPost {
  id: string;
  forumId: string;
  courseId: string;
  userId: string;
  userName: string;
  title: string;
  content: string;
  isQuestion: boolean;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface DiscussionReply {
  id: string;
  postId: string;
  userId: string;
  userName: string;
  content: string;
  parentReplyId?: string; // for nested replies
  createdAt: string;
  updatedAt: string;
}

export interface PostReaction {
  id: string;
  postId: string;
  replyId?: string;
  userId: string;
  type: 'like' | 'helpful' | 'disagree';
  createdAt: string;
}

// New types for Live Sessions
export interface LiveSession {
  id: string;
  courseId: string;
  title: string;
  description: string;
  scheduledAt: string;
  duration: number; // minutes
  instructorId: string;
  instructorName: string;
  meetingUrl?: string; // Zoom, Google Meet, etc.
  recordingUrl?: string; // after session
  sessionContent: LiveSessionContent[];
  attendees: string[]; // user IDs who attended
  isRecorded: boolean;
  status: 'scheduled' | 'live' | 'ended' | 'cancelled';
  createdAt: string;
}

export interface LiveSessionContent {
  id: string;
  sessionId: string;
  type: 'presentation' | 'whiteboard' | 'poll' | 'q&a' | 'breakout-room';
  title: string;
  content: string; // URL, text, or data
  order: number;
  duration?: number; // minutes allocated
  createdAt: string;
}

export interface SessionAttendance {
  id: string;
  sessionId: string;
  userId: string;
  joinedAt: string;
  leftAt?: string;
  totalTime: number; // minutes
}
