import { useState, useEffect } from 'react';
import { ArrowLeft, Clock, BookOpen, CheckCircle, Circle, FileText, MessageSquare, Video, Users, Award } from 'lucide-react';
import { Course, Progress } from '../../types';
import { storage } from '../../utils/storage';
import { useAuth } from '../../contexts/AuthContext';
import { QuizList } from '../Assessments/QuizList';
import { QuizBuilder } from '../Assessments/QuizBuilder';
import { QuizTake } from '../Assessments/QuizTake';
import { QuizResults } from '../Assessments/QuizResults';
import { AssignmentList } from '../Assignments/AssignmentList';
import { AssignmentDetail } from '../Assignments/AssignmentDetail';
import { DiscussionForums } from '../Discussions/DiscussionForums';
import { DiscussionPosts } from '../Discussions/DiscussionPosts';
import { LiveSessionList } from '../LiveSessions/LiveSessionList';
import { LiveSessionDetail } from '../LiveSessions/LiveSessionDetail';

interface CourseDetailProps {
  course: Course;
  onBack: () => void;
}

type TabType = 'lessons' | 'quizzes' | 'assignments' | 'discussions' | 'live-sessions';

export const CourseDetail = ({ course, onBack }: CourseDetailProps) => {
  const { user, updateUserProfile } = useAuth();
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('lessons');
  const [quizMode, setQuizMode] = useState<'list' | 'create' | 'take' | 'results' | null>(null);
  const [selectedQuiz, setSelectedQuiz] = useState<any>(null);
  const [quizAttempt, setQuizAttempt] = useState<any>(null);
  const [assignmentMode, setAssignmentMode] = useState<'list' | 'detail' | null>(null);
  const [selectedAssignment, setSelectedAssignment] = useState<any>(null);
  const [discussionMode, setDiscussionMode] = useState<'forums' | 'posts' | null>(null);
  const [selectedForum, setSelectedForum] = useState<any>(null);
  const [liveSessionMode, setLiveSessionMode] = useState<'list' | 'detail' | null>(null);
  const [selectedSession, setSelectedSession] = useState<any>(null);

  useEffect(() => {
    if (user) {
      const enrolled = user.enrolledCourses.includes(course.id);
      setIsEnrolled(enrolled);

      if (enrolled) {
        const userProgress = storage.getUserProgress(user.id, course.id);
        setProgress(userProgress || {
          userId: user.id,
          courseId: course.id,
          completedLessons: [],
          lastAccessed: new Date().toISOString(),
        });
      }
    }
  }, [user, course.id]);

  const handleEnroll = () => {
    if (user) {
      const updatedCourses = [...user.enrolledCourses, course.id];
      updateUserProfile({ enrolledCourses: updatedCourses });

      const updatedCourse = { ...course, enrolledStudents: [...course.enrolledStudents, user.id] };
      storage.saveCourse(updatedCourse);

      const newProgress: Progress = {
        userId: user.id,
        courseId: course.id,
        completedLessons: [],
        lastAccessed: new Date().toISOString(),
      };
      storage.saveProgress(newProgress);
      setIsEnrolled(true);
      setProgress(newProgress);
    }
  };

  const handleLessonComplete = (lessonId: string) => {
    if (user && progress) {
      const isCompleted = progress.completedLessons.includes(lessonId);
      const updatedCompletedLessons = isCompleted
        ? progress.completedLessons.filter(id => id !== lessonId)
        : [...progress.completedLessons, lessonId];

      const updatedProgress: Progress = {
        ...progress,
        completedLessons: updatedCompletedLessons,
        lastAccessed: new Date().toISOString(),
      };

      storage.saveProgress(updatedProgress);
      setProgress(updatedProgress);
    }
  };

  const selectedLesson = selectedLessonId
    ? course.lessons.find(l => l.id === selectedLessonId)
    : null;

  const getVideoEmbed = (url: string) => {
    // YouTube
    const youtubeMatch = url.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/);
    if (youtubeMatch) {
      return (
        <iframe
          src={`https://www.youtube.com/embed/${youtubeMatch[1]}`}
          className="w-full h-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          title="YouTube video"
        />
      );
    }

    // Vimeo
    const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
    if (vimeoMatch) {
      return (
        <iframe
          src={`https://player.vimeo.com/video/${vimeoMatch[1]}`}
          className="w-full h-full"
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          title="Vimeo video"
        />
      );
    }

    // For other video URLs, try to embed directly
    if (url.includes('video') || url.includes('mp4') || url.includes('webm')) {
      return (
        <video
          src={url}
          controls
          className="w-full h-full"
          title="Video"
        >
          Your browser does not support the video tag.
        </video>
      );
    }

    // Fallback: show link
    return (
      <div className="flex items-center justify-center h-full bg-gray-200">
        <div className="text-center">
          <p className="text-gray-600 mb-2">Video not supported for embedding</p>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:text-blue-700 underline"
          >
            Click to open video
          </a>
        </div>
      </div>
    );
  };

  const progressPercentage = progress
    ? Math.round((progress.completedLessons.length / course.lessons.length) * 100)
    : 0;

  const totalDuration = course.lessons.reduce((acc, lesson) => acc + lesson.duration, 0);

  const isInstructor = user?.role === 'instructor' && course.instructor === user.id;

  const tabs = [
    { id: 'lessons' as TabType, label: 'Lessons', icon: BookOpen },
    { id: 'quizzes' as TabType, label: 'Quizzes', icon: Award },
    { id: 'assignments' as TabType, label: 'Assignments', icon: FileText },
    { id: 'discussions' as TabType, label: 'Discussions', icon: MessageSquare },
    { id: 'live-sessions' as TabType, label: 'Live Sessions', icon: Video },
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'lessons':
        return renderLessonsTab();
      case 'quizzes':
        return renderQuizzesTab();
      case 'assignments':
        return renderAssignmentsTab();
      case 'discussions':
        return renderDiscussionsTab();
      case 'live-sessions':
        return renderLiveSessionsTab();
      default:
        return renderLessonsTab();
    }
  };

  const renderLessonsTab = () => (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2">
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <img
            src={course.thumbnail}
            alt={course.title}
            className="w-full h-64 object-cover"
          />
          <div className="p-8">
            <div className="flex items-center gap-2 mb-4">
              <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-semibold">
                {course.category}
              </span>
              <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm font-semibold capitalize">
                {course.level}
              </span>
            </div>

            <h1 className="text-3xl font-bold text-gray-900 mb-4">{course.title}</h1>
            <p className="text-gray-600 mb-6">{course.description}</p>

            <div className="flex items-center gap-6 text-sm text-gray-600 mb-6">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4" />
                <span>{course.lessons.length} lessons</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span>{totalDuration} minutes</span>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-6">
              <p className="text-gray-600">
                <span className="font-semibold">Instructor:</span> {course.instructorName}
              </p>
            </div>

            {isEnrolled && progress && (
              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-gray-700">Your Progress</span>
                  <span className="text-sm font-bold text-blue-600">{progressPercentage}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-blue-600 h-3 rounded-full transition-all duration-300"
                    style={{ width: `${progressPercentage}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {selectedLesson && (
          <div className="bg-white rounded-xl shadow-sm p-8 mt-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">{selectedLesson.title}</h2>

            {selectedLesson.videoUrl && (
              <div className="mb-6">
                <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden">
                  {getVideoEmbed(selectedLesson.videoUrl)}
                </div>
                <p className="text-sm text-gray-600 mt-2">
                  <a
                    href={selectedLesson.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-700 underline"
                  >
                    Open video in new tab
                  </a>
                </p>
              </div>
            )}

            <div className="prose max-w-none">
              <p className="text-gray-700 whitespace-pre-wrap">{selectedLesson.content}</p>
            </div>
          </div>
        )}
      </div>

      <div className="lg:col-span-1">
        <div className="bg-white rounded-xl shadow-sm p-6 sticky top-6">
          {!isEnrolled ? (
            <button
              onClick={handleEnroll}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition mb-6"
            >
              Enroll Now
            </button>
          ) : null}

          <h3 className="text-lg font-bold text-gray-900 mb-4">Course Content</h3>
          <div className="space-y-2">
            {course.lessons.map((lesson, index) => {
              const isCompleted = progress?.completedLessons.includes(lesson.id);
              const isSelected = selectedLessonId === lesson.id;

              return (
                <div
                  key={lesson.id}
                  className={`p-3 rounded-lg cursor-pointer transition ${
                    isSelected
                      ? 'bg-blue-50 border-2 border-blue-500'
                      : 'bg-gray-50 hover:bg-gray-100'
                  }`}
                  onClick={() => setSelectedLessonId(lesson.id)}
                >
                  <div className="flex items-start gap-3">
                    {isEnrolled && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleLessonComplete(lesson.id);
                        }}
                        className="mt-1"
                      >
                        {isCompleted ? (
                          <CheckCircle className="w-5 h-5 text-green-600" />
                        ) : (
                          <Circle className="w-5 h-5 text-gray-400" />
                        )}
                      </button>
                    )}
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 text-sm">
                        {index + 1}. {lesson.title}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">{lesson.duration} min</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );

  const renderQuizzesTab = () => {
    if (quizMode === 'create') {
      return (
        <QuizBuilder
          courseId={course.id}
          onCancel={() => setQuizMode(null)}
          onSave={() => setQuizMode('list')}
          existingQuiz={selectedQuiz}
        />
      );
    }

    if (quizMode === 'take' && selectedQuiz) {
      return (
        <QuizTake
          quiz={selectedQuiz}
          onComplete={(attempt) => {
            setQuizAttempt(attempt);
            setQuizMode('results');
          }}
          onCancel={() => setQuizMode('list')}
        />
      );
    }

    if (quizMode === 'results' && quizAttempt) {
      return (
        <QuizResults
          quiz={selectedQuiz}
          attempt={quizAttempt}
          onRetake={() => setQuizMode('take')}
          onClose={() => setQuizMode('list')}
        />
      );
    }

    return (
      <QuizList
        courseId={course.id}
        isInstructor={isInstructor}
        onTakeQuiz={(quiz) => {
          setSelectedQuiz(quiz);
          setQuizMode('take');
        }}
        onCreateQuiz={() => setQuizMode('create')}
        onEditQuiz={(quiz) => {
          setSelectedQuiz(quiz);
          setQuizMode('create');
        }}
      />
    );
  };

  const renderAssignmentsTab = () => {
    if (assignmentMode === 'detail' && selectedAssignment) {
      return (
        <AssignmentDetail
          assignment={selectedAssignment}
          isInstructor={isInstructor}
          onBack={() => setAssignmentMode('list')}
        />
      );
    }

    return (
      <AssignmentList
        courseId={course.id}
        isInstructor={isInstructor}
        onViewAssignment={(assignment) => {
          setSelectedAssignment(assignment);
          setAssignmentMode('detail');
        }}
        onCreateAssignment={() => {
          // TODO: Implement assignment creation
          console.log('Create assignment');
        }}
      />
    );
  };

  const renderDiscussionsTab = () => {
    if (discussionMode === 'posts' && selectedForum) {
      return (
        <DiscussionPosts
          forum={selectedForum}
          onBack={() => setDiscussionMode('forums')}
        />
      );
    }

    return (
      <DiscussionForums
        courseId={course.id}
        isInstructor={isInstructor}
        onViewForum={(forum) => {
          setSelectedForum(forum);
          setDiscussionMode('posts');
        }}
        onCreateForum={() => {
          // TODO: Implement forum creation
          console.log('Create forum');
        }}
      />
    );
  };

  const renderLiveSessionsTab = () => {
    if (liveSessionMode === 'detail' && selectedSession) {
      return (
        <LiveSessionDetail
          session={selectedSession}
          isInstructor={isInstructor}
          onBack={() => setLiveSessionMode('list')}
          onJoinSession={(session) => {
            // TODO: Implement session joining
            console.log('Join session:', session);
          }}
        />
      );
    }

    return (
      <LiveSessionList
        courseId={course.id}
        isInstructor={isInstructor}
        onViewSession={(session) => {
          setSelectedSession(session);
          setLiveSessionMode('detail');
        }}
        onJoinSession={(session) => {
          // TODO: Implement session joining
          console.log('Join session:', session);
        }}
        onCreateSession={() => {
          // TODO: Implement session creation
          console.log('Create session');
        }}
      />
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-5 h-5" />
        Back
      </button>

      {/* Tab Navigation */}
      <div className="mb-8">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-4 h-4 mr-2" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      {renderTabContent()}
    </div>
  );
};
