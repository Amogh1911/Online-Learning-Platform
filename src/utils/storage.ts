import { User, Course, Progress, Quiz, QuizAttempt, Assignment, Submission, AssignmentGrade, DiscussionForum, DiscussionPost, DiscussionReply, PostReaction, LiveSession, SessionAttendance } from '../types';

const STORAGE_KEYS = {
  USERS: 'learning_platform_users',
  CURRENT_USER: 'learning_platform_current_user',
  COURSES: 'learning_platform_courses',
  PROGRESS: 'learning_platform_progress',
  QUIZZES: 'learning_platform_quizzes',
  QUIZ_ATTEMPTS: 'learning_platform_quiz_attempts',
  ASSIGNMENTS: 'learning_platform_assignments',
  SUBMISSIONS: 'learning_platform_submissions',
  ASSIGNMENT_GRADES: 'learning_platform_assignment_grades',
  DISCUSSION_FORUMS: 'learning_platform_discussion_forums',
  DISCUSSION_POSTS: 'learning_platform_discussion_posts',
  DISCUSSION_REPLIES: 'learning_platform_discussion_replies',
  POST_REACTIONS: 'learning_platform_post_reactions',
  LIVE_SESSIONS: 'learning_platform_live_sessions',
  SESSION_ATTENDANCE: 'learning_platform_session_attendance',
};

export const storage = {
  // User operations
  getUsers: (): User[] => {
    const users = localStorage.getItem(STORAGE_KEYS.USERS);
    return users ? JSON.parse(users) : [];
  },

  saveUser: (user: User): void => {
    const users = storage.getUsers();
    const existingIndex = users.findIndex(u => u.id === user.id);

    if (existingIndex >= 0) {
      users[existingIndex] = user;
    } else {
      users.push(user);
    }

    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  },

  getUserByEmail: (email: string): User | undefined => {
    if (!email) return undefined;
    const normalized = email.trim().toLowerCase();
    const users = storage.getUsers();
    return users.find(u => u.email && u.email.trim().toLowerCase() === normalized);
  },

  getCurrentUser: (): User | null => {
    const user = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return user ? JSON.parse(user) : null;
  },

  setCurrentUser: (user: User | null): void => {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  },

  updateUser: (userId: string, updates: Partial<User>): void => {
    const users = storage.getUsers();
    const userIndex = users.findIndex(u => u.id === userId);

    if (userIndex >= 0) {
      users[userIndex] = { ...users[userIndex], ...updates };
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

      const currentUser = storage.getCurrentUser();
      if (currentUser?.id === userId) {
        storage.setCurrentUser(users[userIndex]);
      }
    }
  },

  // Course operations
  getCourses: (): Course[] => {
    const courses = localStorage.getItem(STORAGE_KEYS.COURSES);
    return courses ? JSON.parse(courses) : [];
  },

  saveCourse: (course: Course): void => {
    const courses = storage.getCourses();
    const existingIndex = courses.findIndex(c => c.id === course.id);

    if (existingIndex >= 0) {
      courses[existingIndex] = course;
    } else {
      courses.push(course);
    }

    localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(courses));
  },

  getCourseById: (courseId: string): Course | undefined => {
    const courses = storage.getCourses();
    return courses.find(c => c.id === courseId);
  },

  deleteCourse: (courseId: string): void => {
    const courses = storage.getCourses().filter(c => c.id !== courseId);
    localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(courses));
  },

  // Progress operations
  getProgress: (): Progress[] => {
    const progress = localStorage.getItem(STORAGE_KEYS.PROGRESS);
    return progress ? JSON.parse(progress) : [];
  },

  getUserProgress: (userId: string, courseId: string): Progress | undefined => {
    const allProgress = storage.getProgress();
    return allProgress.find(p => p.userId === userId && p.courseId === courseId);
  },

  saveProgress: (progress: Progress): void => {
    const allProgress = storage.getProgress();
    const existingIndex = allProgress.findIndex(
      p => p.userId === progress.userId && p.courseId === progress.courseId
    );

    if (existingIndex >= 0) {
      allProgress[existingIndex] = progress;
    } else {
      allProgress.push(progress);
    }

    localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(allProgress));
  },

  // Clear all data
  clearAll: (): void => {
    localStorage.removeItem(STORAGE_KEYS.USERS);
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    localStorage.removeItem(STORAGE_KEYS.COURSES);
    localStorage.removeItem(STORAGE_KEYS.PROGRESS);
    localStorage.removeItem(STORAGE_KEYS.QUIZZES);
    localStorage.removeItem(STORAGE_KEYS.QUIZ_ATTEMPTS);
    localStorage.removeItem(STORAGE_KEYS.ASSIGNMENTS);
    localStorage.removeItem(STORAGE_KEYS.SUBMISSIONS);
    localStorage.removeItem(STORAGE_KEYS.ASSIGNMENT_GRADES);
    localStorage.removeItem(STORAGE_KEYS.DISCUSSION_FORUMS);
    localStorage.removeItem(STORAGE_KEYS.DISCUSSION_POSTS);
    localStorage.removeItem(STORAGE_KEYS.DISCUSSION_REPLIES);
    localStorage.removeItem(STORAGE_KEYS.POST_REACTIONS);
    localStorage.removeItem(STORAGE_KEYS.LIVE_SESSIONS);
    localStorage.removeItem(STORAGE_KEYS.SESSION_ATTENDANCE);
  },

  // Quiz operations
  getQuizzes: (): Quiz[] => {
    const quizzes = localStorage.getItem(STORAGE_KEYS.QUIZZES);
    return quizzes ? JSON.parse(quizzes) : [];
  },

  saveQuiz: (quiz: Quiz): void => {
    const quizzes = storage.getQuizzes();
    const existingIndex = quizzes.findIndex(q => q.id === quiz.id);

    if (existingIndex >= 0) {
      quizzes[existingIndex] = quiz;
    } else {
      quizzes.push(quiz);
    }

    localStorage.setItem(STORAGE_KEYS.QUIZZES, JSON.stringify(quizzes));
  },

  getQuizzesByCourse: (courseId: string): Quiz[] => {
    const quizzes = storage.getQuizzes();
    return quizzes.filter(q => q.courseId === courseId);
  },

  getQuizById: (quizId: string): Quiz | undefined => {
    const quizzes = storage.getQuizzes();
    return quizzes.find(q => q.id === quizId);
  },

  deleteQuiz: (quizId: string): void => {
    const quizzes = storage.getQuizzes().filter(q => q.id !== quizId);
    localStorage.setItem(STORAGE_KEYS.QUIZZES, JSON.stringify(quizzes));
  },

  // Quiz attempt operations
  getQuizAttempts: (): QuizAttempt[] => {
    const attempts = localStorage.getItem(STORAGE_KEYS.QUIZ_ATTEMPTS);
    return attempts ? JSON.parse(attempts) : [];
  },

  saveQuizAttempt: (attempt: QuizAttempt): void => {
    const attempts = storage.getQuizAttempts();
    const existingIndex = attempts.findIndex(a => a.id === attempt.id);

    if (existingIndex >= 0) {
      attempts[existingIndex] = attempt;
    } else {
      attempts.push(attempt);
    }

    localStorage.setItem(STORAGE_KEYS.QUIZ_ATTEMPTS, JSON.stringify(attempts));
  },

  getQuizAttemptsByUser: (userId: string, quizId: string): QuizAttempt[] => {
    const attempts = storage.getQuizAttempts();
    return attempts.filter(a => a.userId === userId && a.quizId === quizId);
  },

  // Assignment operations
  getAssignments: (): Assignment[] => {
    const assignments = localStorage.getItem(STORAGE_KEYS.ASSIGNMENTS);
    return assignments ? JSON.parse(assignments) : [];
  },

  saveAssignment: (assignment: Assignment): void => {
    const assignments = storage.getAssignments();
    const existingIndex = assignments.findIndex(a => a.id === assignment.id);

    if (existingIndex >= 0) {
      assignments[existingIndex] = assignment;
    } else {
      assignments.push(assignment);
    }

    localStorage.setItem(STORAGE_KEYS.ASSIGNMENTS, JSON.stringify(assignments));
  },

  getAssignmentsByCourse: (courseId: string): Assignment[] => {
    const assignments = storage.getAssignments();
    return assignments.filter(a => a.courseId === courseId);
  },

  getAssignmentById: (assignmentId: string): Assignment | undefined => {
    const assignments = storage.getAssignments();
    return assignments.find(a => a.id === assignmentId);
  },

  deleteAssignment: (assignmentId: string): void => {
    const assignments = storage.getAssignments().filter(a => a.id !== assignmentId);
    localStorage.setItem(STORAGE_KEYS.ASSIGNMENTS, JSON.stringify(assignments));
  },

  // Submission operations
  getSubmissions: (): Submission[] => {
    const submissions = localStorage.getItem(STORAGE_KEYS.SUBMISSIONS);
    return submissions ? JSON.parse(submissions) : [];
  },

  saveSubmission: (submission: Submission): void => {
    const submissions = storage.getSubmissions();
    const existingIndex = submissions.findIndex(s => s.id === submission.id);

    if (existingIndex >= 0) {
      submissions[existingIndex] = submission;
    } else {
      submissions.push(submission);
    }

    localStorage.setItem(STORAGE_KEYS.SUBMISSIONS, JSON.stringify(submissions));
  },

  getSubmissionsByAssignment: (assignmentId: string): Submission[] => {
    const submissions = storage.getSubmissions();
    return submissions.filter(s => s.assignmentId === assignmentId);
  },

  getUserSubmission: (userId: string, assignmentId: string): Submission | undefined => {
    const submissions = storage.getSubmissions();
    return submissions.find(s => s.userId === userId && s.assignmentId === assignmentId);
  },

  // Assignment grade operations
  getAssignmentGrades: (): AssignmentGrade[] => {
    const grades = localStorage.getItem(STORAGE_KEYS.ASSIGNMENT_GRADES);
    return grades ? JSON.parse(grades) : [];
  },

  saveAssignmentGrade: (grade: AssignmentGrade): void => {
    const grades = storage.getAssignmentGrades();
    const existingIndex = grades.findIndex(g => g.id === grade.id);

    if (existingIndex >= 0) {
      grades[existingIndex] = grade;
    } else {
      grades.push(grade);
    }

    localStorage.setItem(STORAGE_KEYS.ASSIGNMENT_GRADES, JSON.stringify(grades));
  },

  getGradeBySubmission: (submissionId: string): AssignmentGrade | undefined => {
    const grades = storage.getAssignmentGrades();
    return grades.find(g => g.submissionId === submissionId);
  },

  // Discussion forum operations
  getDiscussionForums: (): DiscussionForum[] => {
    const forums = localStorage.getItem(STORAGE_KEYS.DISCUSSION_FORUMS);
    return forums ? JSON.parse(forums) : [];
  },

  saveDiscussionForum: (forum: DiscussionForum): void => {
    const forums = storage.getDiscussionForums();
    const existingIndex = forums.findIndex(f => f.id === forum.id);

    if (existingIndex >= 0) {
      forums[existingIndex] = forum;
    } else {
      forums.push(forum);
    }

    localStorage.setItem(STORAGE_KEYS.DISCUSSION_FORUMS, JSON.stringify(forums));
  },

  getForumsByCourse: (courseId: string): DiscussionForum[] => {
    const forums = storage.getDiscussionForums();
    return forums.filter(f => f.courseId === courseId);
  },

  getForumById: (forumId: string): DiscussionForum | undefined => {
    const forums = storage.getDiscussionForums();
    return forums.find(f => f.id === forumId);
  },

  // Discussion post operations
  getDiscussionPosts: (): DiscussionPost[] => {
    const posts = localStorage.getItem(STORAGE_KEYS.DISCUSSION_POSTS);
    return posts ? JSON.parse(posts) : [];
  },

  saveDiscussionPost: (post: DiscussionPost): void => {
    const posts = storage.getDiscussionPosts();
    const existingIndex = posts.findIndex(p => p.id === post.id);

    if (existingIndex >= 0) {
      posts[existingIndex] = post;
    } else {
      posts.push(post);
    }

    localStorage.setItem(STORAGE_KEYS.DISCUSSION_POSTS, JSON.stringify(posts));
  },

  getPostsByForum: (forumId: string): DiscussionPost[] => {
    const posts = storage.getDiscussionPosts();
    return posts.filter(p => p.forumId === forumId);
  },

  getPostById: (postId: string): DiscussionPost | undefined => {
    const posts = storage.getDiscussionPosts();
    return posts.find(p => p.id === postId);
  },

  // Discussion reply operations
  getDiscussionReplies: (): DiscussionReply[] => {
    const replies = localStorage.getItem(STORAGE_KEYS.DISCUSSION_REPLIES);
    return replies ? JSON.parse(replies) : [];
  },

  saveDiscussionReply: (reply: DiscussionReply): void => {
    const replies = storage.getDiscussionReplies();
    const existingIndex = replies.findIndex(r => r.id === reply.id);

    if (existingIndex >= 0) {
      replies[existingIndex] = reply;
    } else {
      replies.push(reply);
    }

    localStorage.setItem(STORAGE_KEYS.DISCUSSION_REPLIES, JSON.stringify(replies));
  },

  getRepliesByPost: (postId: string): DiscussionReply[] => {
    const replies = storage.getDiscussionReplies();
    return replies.filter(r => r.postId === postId);
  },

  // Post reaction operations
  getPostReactions: (): PostReaction[] => {
    const reactions = localStorage.getItem(STORAGE_KEYS.POST_REACTIONS);
    return reactions ? JSON.parse(reactions) : [];
  },

  savePostReaction: (reaction: PostReaction): void => {
    const reactions = storage.getPostReactions();
    const existingIndex = reactions.findIndex(r => r.id === reaction.id);

    if (existingIndex >= 0) {
      reactions[existingIndex] = reaction;
    } else {
      reactions.push(reaction);
    }

    localStorage.setItem(STORAGE_KEYS.POST_REACTIONS, JSON.stringify(reactions));
  },

  getReactionsByPost: (postId: string): PostReaction[] => {
    const reactions = storage.getPostReactions();
    return reactions.filter(r => r.postId === postId);
  },

  // Live session operations
  getLiveSessions: (): LiveSession[] => {
    const sessions = localStorage.getItem(STORAGE_KEYS.LIVE_SESSIONS);
    return sessions ? JSON.parse(sessions) : [];
  },

  saveLiveSession: (session: LiveSession): void => {
    const sessions = storage.getLiveSessions();
    const existingIndex = sessions.findIndex(s => s.id === session.id);

    if (existingIndex >= 0) {
      sessions[existingIndex] = session;
    } else {
      sessions.push(session);
    }

    localStorage.setItem(STORAGE_KEYS.LIVE_SESSIONS, JSON.stringify(sessions));
  },

  getSessionsByCourse: (courseId: string): LiveSession[] => {
    const sessions = storage.getLiveSessions();
    return sessions.filter(s => s.courseId === courseId);
  },

  getSessionById: (sessionId: string): LiveSession | undefined => {
    const sessions = storage.getLiveSessions();
    return sessions.find(s => s.id === sessionId);
  },

  deleteLiveSession: (sessionId: string): void => {
    const sessions = storage.getLiveSessions().filter(s => s.id !== sessionId);
    localStorage.setItem(STORAGE_KEYS.LIVE_SESSIONS, JSON.stringify(sessions));
  },

  // Session attendance operations
  getSessionAttendance: (): SessionAttendance[] => {
    const attendance = localStorage.getItem(STORAGE_KEYS.SESSION_ATTENDANCE);
    return attendance ? JSON.parse(attendance) : [];
  },

  saveSessionAttendance: (attendance: SessionAttendance): void => {
    const allAttendance = storage.getSessionAttendance();
    const existingIndex = allAttendance.findIndex(a => a.id === attendance.id);

    if (existingIndex >= 0) {
      allAttendance[existingIndex] = attendance;
    } else {
      allAttendance.push(attendance);
    }

    localStorage.setItem(STORAGE_KEYS.SESSION_ATTENDANCE, JSON.stringify(allAttendance));
  },

  getAttendanceBySession: (sessionId: string): SessionAttendance[] => {
    const attendance = storage.getSessionAttendance();
    return attendance.filter(a => a.sessionId === sessionId);
  },

  // Initialize with sample data (only when storage is empty)
  initializeSampleData: (): void => {
    // Only initialize if there are no courses and no users yet
    if (storage.getCourses().length > 0 || storage.getUsers().length > 0) {
      return;
    }

    const sampleCourses: Course[] = [
        {
          id: '1',
          title: 'Web Development Fundamentals',
          description: 'Learn the basics of HTML, CSS, and JavaScript to build modern websites. Perfect for beginners!',
          instructor: 'instructor1',
          instructorName: 'Sarah Johnson',
          thumbnail: 'https://images.pexels.com/photos/1181671/pexels-photo-1181671.jpeg?auto=compress&cs=tinysrgb&w=800',
          category: 'Web Development',
          level: 'beginner',
          enrolledStudents: [],
          createdAt: new Date().toISOString(),
          lessons: [
            {
              id: 'l1',
              title: 'Introduction to HTML',
              content: 'HTML is the standard markup language for creating web pages. In this lesson, you will learn the basic structure of HTML documents, common tags, and how to create your first webpage.',
              duration: 30,
              order: 1,
            },
            {
              id: 'l2',
              title: 'Styling with CSS',
              content: 'CSS is used to style and layout web pages. Learn about selectors, properties, the box model, and responsive design principles.',
              duration: 45,
              order: 2,
            },
            {
              id: 'l3',
              title: 'JavaScript Basics',
              content: 'JavaScript adds interactivity to websites. Discover variables, functions, events, and DOM manipulation.',
              duration: 60,
              order: 3,
            },
          ],
        },
        {
          id: '2',
          title: 'Advanced React Patterns',
          description: 'Master advanced React concepts including hooks, context, and performance optimization.',
          instructor: 'instructor1',
          instructorName: 'Sarah Johnson',
          thumbnail: 'https://images.pexels.com/photos/11035471/pexels-photo-11035471.jpeg?auto=compress&cs=tinysrgb&w=800',
          category: 'Frontend',
          level: 'advanced',
          enrolledStudents: [],
          createdAt: new Date().toISOString(),
          lessons: [
            {
              id: 'l4',
              title: 'Custom Hooks',
              content: 'Learn how to create reusable custom hooks to encapsulate complex logic and state management.',
              duration: 40,
              order: 1,
            },
            {
              id: 'l5',
              title: 'Context API Deep Dive',
              content: 'Master the Context API for efficient state management across your React application.',
              duration: 50,
              order: 2,
            },
          ],
        },
        {
          id: '3',
          title: 'Data Science with Python',
          description: 'Introduction to data analysis, visualization, and machine learning using Python. Become a data expert!',
          instructor: 'instructor2',
          instructorName: 'Dr. Michael Chen',
          thumbnail: 'https://images.pexels.com/photos/1181467/pexels-photo-1181467.jpeg?auto=compress&cs=tinysrgb&w=800',
          category: 'Data Science',
          level: 'intermediate',
          enrolledStudents: [],
          createdAt: new Date().toISOString(),
          lessons: [
            {
              id: 'l6',
              title: 'Python for Data Analysis',
              content: 'Introduction to NumPy and Pandas for data manipulation and analysis.',
              duration: 55,
              order: 1,
            },
            {
              id: 'l7',
              title: 'Data Visualization',
              content: 'Create compelling visualizations using Matplotlib and Seaborn.',
              duration: 45,
              order: 2,
            },
          ],
        },
        {
          id: '4',
          title: 'Mobile App Development with React Native',
          description: 'Build cross-platform mobile apps using React Native. Create amazing mobile experiences!',
          instructor: 'instructor3',
          instructorName: 'Alex Turner',
          thumbnail: 'https://images.pexels.com/photos/1181244/pexels-photo-1181244.jpeg?auto=compress&cs=tinysrgb&w=800',
          category: 'Mobile Development',
          level: 'intermediate',
          enrolledStudents: [],
          createdAt: new Date().toISOString(),
          lessons: [
            {
              id: 'l8',
              title: 'React Native Basics',
              content: 'Introduction to React Native components and styling.',
              duration: 45,
              order: 1,
            },
            {
              id: 'l9',
              title: 'Navigation and State Management',
              content: 'Learn about React Navigation and state management in React Native.',
              duration: 50,
              order: 2,
            }
          ],
        },
        {
          id: '5',
          title: 'UI/UX Design Fundamentals',
          description: 'Master the principles of user interface and user experience design.',
          instructor: 'instructor4',
          instructorName: 'Emma Davis',
          thumbnail: 'https://images.pexels.com/photos/196644/pexels-photo-196644.jpeg?auto=compress&cs=tinysrgb&w=800',
          category: 'Design',
          level: 'beginner',
          enrolledStudents: [],
          createdAt: new Date().toISOString(),
          lessons: [
            {
              id: 'l10',
              title: 'Design Principles',
              content: 'Learn about color theory, typography, and layout principles.',
              duration: 40,
              order: 1,
            },
            {
              id: 'l11',
              title: 'User Research',
              content: 'Understanding user needs and creating user personas.',
              duration: 45,
              order: 2,
            }
          ],
        }
      ];

      // Add sample instructor users so courses reference valid instructors
      const sampleUsers: User[] = [
        {
          id: 'instructor1',
          email: 'sarah.johnson@example.com',
          name: 'Sarah Johnson',
          role: 'instructor',
          enrolledCourses: [],
          createdAt: new Date().toISOString(),
        },
        {
          id: 'instructor2',
          email: 'michael.chen@example.com',
          name: 'Dr. Michael Chen',
          role: 'instructor',
          enrolledCourses: [],
          createdAt: new Date().toISOString(),
        },
        {
          id: 'instructor3',
          email: 'alex.turner@example.com',
          name: 'Alex Turner',
          role: 'instructor',
          enrolledCourses: [],
          createdAt: new Date().toISOString(),
        },
        {
          id: 'instructor4',
          email: 'emma.davis@example.com',
          name: 'Emma Davis',
          role: 'instructor',
          enrolledCourses: [],
          createdAt: new Date().toISOString(),
        },
      ];

      sampleUsers.forEach(u => storage.saveUser(u));

      sampleCourses.forEach(course => storage.saveCourse(course));

      // Add sample quizzes
      const sampleQuizzes: Quiz[] = [
        {
          id: 'quiz1',
          courseId: '1', // Web Development Fundamentals
          lessonId: 'l1', // Introduction to HTML
          title: 'HTML Basics Quiz',
          description: 'Test your knowledge of HTML fundamentals',
          questions: [
            {
              id: 'q1',
              type: 'multiple-choice',
              question: 'What does HTML stand for?',
              options: ['Hyper Text Markup Language', 'High Tech Modern Language', 'Home Tool Markup Language', 'Hyperlink and Text Markup Language'],
              correctAnswer: 'Hyper Text Markup Language',
              points: 10,
              order: 1,
            },
            {
              id: 'q2',
              type: 'true-false',
              question: 'HTML tags are case-sensitive.',
              correctAnswer: 'false',
              points: 5,
              order: 2,
            },
            {
              id: 'q3',
              type: 'short-answer',
              question: 'What is the purpose of the <head> tag in HTML?',
              correctAnswer: 'Contains meta information about the document',
              points: 15,
              order: 3,
            },
          ],
          passingScore: 70,
          totalPoints: 30,
          allowRetakes: true,
          timeLimit: 15,
          showAnswers: true,
          createdAt: new Date().toISOString(),
        },
        {
          id: 'quiz2',
          courseId: '1', // Web Development Fundamentals
          title: 'CSS Fundamentals Quiz',
          description: 'Test your understanding of CSS concepts',
          questions: [
            {
              id: 'q4',
              type: 'multiple-choice',
              question: 'Which CSS property is used to change the text color?',
              options: ['font-color', 'text-color', 'color', 'foreground-color'],
              correctAnswer: 'color',
              points: 10,
              order: 1,
            },
            {
              id: 'q5',
              type: 'multiple-choice',
              question: 'What does CSS stand for?',
              options: ['Computer Style Sheets', 'Creative Style Sheets', 'Cascading Style Sheets', 'Colorful Style Sheets'],
              correctAnswer: 'Cascading Style Sheets',
              points: 10,
              order: 2,
            },
          ],
          passingScore: 80,
          totalPoints: 20,
          allowRetakes: true,
          timeLimit: 10,
          showAnswers: true,
          createdAt: new Date().toISOString(),
        },
        {
          id: 'quiz3',
          courseId: '2', // Advanced React Patterns
          title: 'React Hooks Quiz',
          description: 'Test your knowledge of React hooks',
          questions: [
            {
              id: 'q6',
              type: 'multiple-choice',
              question: 'Which hook is used for side effects in functional components?',
              options: ['useState', 'useEffect', 'useContext', 'useReducer'],
              correctAnswer: 'useEffect',
              points: 10,
              order: 1,
            },
          ],
          passingScore: 70,
          totalPoints: 10,
          allowRetakes: true,
          timeLimit: 5,
          showAnswers: true,
          createdAt: new Date().toISOString(),
        },
      ];

      // Add sample assignments
      const sampleAssignments: Assignment[] = [
        {
          id: 'assignment1',
          courseId: '1', // Web Development Fundamentals
          title: 'Build Your First Website',
          description: 'Create a simple personal website using HTML and CSS',
          instructions: 'Using the HTML and CSS concepts learned in the first two lessons, create a personal website with at least 3 pages (Home, About, Contact). Include proper semantic HTML, CSS styling, and responsive design.',
          rubric: [
            {
              id: 'rubric1',
              criteria: 'HTML Structure',
              maxPoints: 25,
              levels: [
                { level: 'Excellent', description: 'Proper semantic HTML with all required elements', points: 25 },
                { level: 'Good', description: 'Mostly correct HTML structure', points: 20 },
                { level: 'Fair', description: 'Basic HTML structure with some issues', points: 15 },
                { level: 'Poor', description: 'Incomplete or incorrect HTML', points: 10 },
              ],
            },
            {
              id: 'rubric2',
              criteria: 'CSS Styling',
              maxPoints: 25,
              levels: [
                { level: 'Excellent', description: 'Creative and consistent styling throughout', points: 25 },
                { level: 'Good', description: 'Good use of CSS properties', points: 20 },
                { level: 'Fair', description: 'Basic styling applied', points: 15 },
                { level: 'Poor', description: 'Minimal or no styling', points: 10 },
              ],
            },
          ],
          dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
          weight: 20,
          fileTypesAllowed: ['zip', 'html'],
          maxFileSize: 10 * 1024 * 1024, // 10MB
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: 'assignment2',
          courseId: '3', // Data Science with Python
          title: 'Data Analysis Project',
          description: 'Analyze a dataset and create visualizations',
          instructions: 'Choose a dataset of your interest and perform exploratory data analysis. Create at least 3 different visualizations and write a brief report explaining your findings.',
          rubric: [
            {
              id: 'rubric3',
              criteria: 'Data Analysis',
              maxPoints: 30,
              levels: [
                { level: 'Excellent', description: 'Comprehensive analysis with insights', points: 30 },
                { level: 'Good', description: 'Good analysis with some insights', points: 25 },
                { level: 'Fair', description: 'Basic analysis performed', points: 20 },
                { level: 'Poor', description: 'Incomplete analysis', points: 15 },
              ],
            },
          ],
          dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(), // 14 days from now
          weight: 25,
          fileTypesAllowed: ['ipynb', 'py', 'pdf'],
          maxFileSize: 50 * 1024 * 1024, // 50MB
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];

      // Add sample discussion forums
      const sampleForums: DiscussionForum[] = [
        {
          id: 'forum1',
          courseId: '1', // Web Development Fundamentals
          title: 'General Discussion',
          description: 'Discuss web development topics, ask questions, and share your projects',
          isActive: true,
          createdAt: new Date().toISOString(),
        },
        {
          id: 'forum2',
          courseId: '1', // Web Development Fundamentals
          lessonId: 'l1', // Introduction to HTML
          title: 'HTML Questions',
          description: 'Ask questions about HTML concepts and get help from instructors and peers',
          isActive: true,
          createdAt: new Date().toISOString(),
        },
        {
          id: 'forum3',
          courseId: '2', // Advanced React Patterns
          title: 'React Best Practices',
          description: 'Discuss advanced React patterns and share best practices',
          isActive: true,
          createdAt: new Date().toISOString(),
        },
      ];

      // Add sample discussion posts
      const samplePosts: DiscussionPost[] = [
        {
          id: 'post1',
          forumId: 'forum1',
          courseId: '1',
          userId: 'student1',
          userName: 'John Doe',
          title: 'Welcome to Web Development!',
          content: 'Hi everyone! I\'m excited to start learning web development. What are your goals for this course?',
          isQuestion: false,
          tags: ['introduction', 'goals'],
          createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
          updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: 'post2',
          forumId: 'forum2',
          courseId: '1',
          userId: 'student2',
          userName: 'Jane Smith',
          title: 'Help with HTML tables',
          content: 'I\'m having trouble understanding how to create tables in HTML. Can someone explain the difference between <th> and <td> tags?',
          isQuestion: true,
          tags: ['html', 'tables', 'help'],
          createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
          updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        },
      ];

      // Add sample discussion replies
      const sampleReplies: DiscussionReply[] = [
        {
          id: 'reply1',
          postId: 'post1',
          userId: 'instructor1',
          userName: 'Sarah Johnson',
          content: 'Welcome to the course! I\'m excited to have you all here. Feel free to ask questions anytime.',
          createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000).toISOString(), // 2 hours after post
          updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: 'reply2',
          postId: 'post2',
          userId: 'instructor1',
          userName: 'Sarah Johnson',
          content: 'Great question! The <th> tag is used for table headers (usually bold and centered), while <td> is used for regular table data cells.',
          createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000 + 1 * 60 * 60 * 1000).toISOString(), // 1 hour after post
          updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000 + 1 * 60 * 60 * 1000).toISOString(),
        },
      ];

      // Add sample live sessions
      const sampleSessions: LiveSession[] = [
        {
          id: 'session1',
          courseId: '1', // Web Development Fundamentals
          title: 'Q&A Session: HTML & CSS',
          description: 'Join us for a live Q&A session to discuss HTML and CSS concepts and get your questions answered in real-time.',
          scheduledAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days from now
          duration: 60,
          instructorId: 'instructor1',
          instructorName: 'Sarah Johnson',
          meetingUrl: 'https://meet.google.com/abc-defg-hij', // Demo URL
          sessionContent: [
            {
              id: 'content1',
              sessionId: 'session1',
              type: 'presentation',
              title: 'HTML & CSS Review',
              content: 'Review of key concepts from the first two lessons',
              order: 1,
              duration: 20,
              createdAt: new Date().toISOString(),
            },
            {
              id: 'content2',
              sessionId: 'session1',
              type: 'q&a',
              title: 'Open Q&A',
              content: 'Answer student questions about HTML and CSS',
              order: 2,
              duration: 40,
              createdAt: new Date().toISOString(),
            },
          ],
          attendees: [],
          isRecorded: false,
          status: 'scheduled',
          createdAt: new Date().toISOString(),
        },
        {
          id: 'session2',
          courseId: '2', // Advanced React Patterns
          title: 'Advanced React Workshop',
          description: 'Hands-on workshop covering advanced React patterns including custom hooks and performance optimization.',
          scheduledAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
          duration: 90,
          instructorId: 'instructor1',
          instructorName: 'Sarah Johnson',
          meetingUrl: 'https://zoom.us/j/123456789', // Demo URL
          sessionContent: [
            {
              id: 'content3',
              sessionId: 'session2',
              type: 'presentation',
              title: 'Custom Hooks Deep Dive',
              content: 'Advanced patterns for creating reusable custom hooks',
              order: 1,
              duration: 30,
              createdAt: new Date().toISOString(),
            },
            {
              id: 'content4',
              sessionId: 'session2',
              type: 'breakout-room',
              title: 'Group Exercise',
              content: 'Work in small groups to implement custom hooks',
              order: 2,
              duration: 45,
              createdAt: new Date().toISOString(),
            },
            {
              id: 'content5',
              sessionId: 'session2',
              type: 'q&a',
              title: 'Wrap-up Discussion',
              content: 'Discuss solutions and answer questions',
              order: 3,
              duration: 15,
              createdAt: new Date().toISOString(),
            },
          ],
          attendees: [],
          isRecorded: true,
          status: 'scheduled',
          createdAt: new Date().toISOString(),
        },
      ];

      // Add sample students for demo purposes
      const sampleStudents: User[] = [
        {
          id: 'student1',
          email: 'john.doe@example.com',
          name: 'John Doe',
          role: 'student',
          enrolledCourses: ['1'], // Enrolled in Web Development
          createdAt: new Date().toISOString(),
        },
        {
          id: 'student2',
          email: 'jane.smith@example.com',
          name: 'Jane Smith',
          role: 'student',
          enrolledCourses: ['1', '3'], // Enrolled in Web Development and Data Science
          createdAt: new Date().toISOString(),
        },
      ];

      // Save all demo data
      sampleStudents.forEach(u => storage.saveUser(u));
      sampleQuizzes.forEach(q => storage.saveQuiz(q));
      sampleAssignments.forEach(a => storage.saveAssignment(a));
      sampleForums.forEach(f => storage.saveDiscussionForum(f));
      samplePosts.forEach(p => storage.saveDiscussionPost(p));
      sampleReplies.forEach(r => storage.saveDiscussionReply(r));
      sampleSessions.forEach(s => storage.saveLiveSession(s));
    },

  };