import { useState, useEffect } from 'react';
import { Play, Edit, Trash2, Plus, BookOpen, Clock, Target } from 'lucide-react';
import { Quiz, QuizAttempt } from '../../types';
import { storage } from '../../utils/storage';
import { useAuth } from '../../contexts/AuthContext';

interface QuizListProps {
  courseId: string;
  isInstructor?: boolean;
  onTakeQuiz?: (quiz: Quiz) => void;
  onEditQuiz?: (quiz: Quiz) => void;
  onCreateQuiz?: () => void;
}

export const QuizList = ({ courseId, isInstructor = false, onTakeQuiz, onEditQuiz, onCreateQuiz }: QuizListProps) => {
  const { user } = useAuth();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);

  useEffect(() => {
    loadQuizzes();
    if (user) {
      loadAttempts();
    }
  }, [courseId, user]);

  const loadQuizzes = () => {
    const courseQuizzes = storage.getQuizzesByCourse(courseId);
    setQuizzes(courseQuizzes);
  };

  const loadAttempts = () => {
    if (!user) return;
    const userAttempts = storage.getQuizzes()
      .filter(quiz => quiz.courseId === courseId)
      .flatMap(quiz => storage.getQuizAttemptsByUser(user.id, quiz.id));
    setAttempts(userAttempts);
  };

  const getQuizStatus = (quiz: Quiz) => {
    if (!user) return 'available';

    const userAttempts = attempts.filter(a => a.quizId === quiz.id);
    if (userAttempts.length === 0) return 'available';

    const latestAttempt = userAttempts.sort((a, b) =>
      new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
    )[0];

    if (latestAttempt.passed) return 'passed';
    if (quiz.allowRetakes) return 'failed_can_retake';
    return 'failed_no_retake';
  };

  const getBestScore = (quiz: Quiz) => {
    if (!user) return null;

    const userAttempts = attempts.filter(a => a.quizId === quiz.id);
    if (userAttempts.length === 0) return null;

    return Math.max(...userAttempts.map(a => (a.score / quiz.totalPoints) * 100));
  };

  const handleDeleteQuiz = (quizId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this quiz? This action cannot be undone.')) {
      storage.deleteQuiz(quizId);
      loadQuizzes();
    }
  };

  const formatTime = (minutes?: number) => {
    if (!minutes) return 'No limit';
    return `${minutes} min`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Quizzes</h2>
          <p className="text-gray-600">Test your knowledge and track your progress</p>
        </div>
        {isInstructor && onCreateQuiz && (
          <button
            onClick={onCreateQuiz}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Quiz
          </button>
        )}
      </div>

      {/* Quiz List */}
      {quizzes.length === 0 ? (
        <div className="text-center py-12">
          <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No quizzes available</h3>
          <p className="text-gray-600">
            {isInstructor
              ? 'Create your first quiz to help students test their knowledge.'
              : 'Check back later for quizzes from your instructor.'
            }
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {quizzes.map((quiz) => {
            const status = getQuizStatus(quiz);
            const bestScore = getBestScore(quiz);
            const attemptCount = attempts.filter(a => a.quizId === quiz.id).length;

            return (
              <div
                key={quiz.id}
                className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
              >
                {/* Quiz Header */}
                <div className="mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{quiz.title}</h3>
                  {quiz.description && (
                    <p className="text-sm text-gray-600 line-clamp-2">{quiz.description}</p>
                  )}
                </div>

                {/* Quiz Stats */}
                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <Target className="w-4 h-4 mr-2" />
                    <span>{quiz.questions.length} questions • {quiz.totalPoints} points</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Clock className="w-4 h-4 mr-2" />
                    <span>{formatTime(quiz.timeLimit)}</span>
                  </div>
                  {bestScore !== null && (
                    <div className="text-sm text-gray-600">
                      Best Score: {Math.round(bestScore)}%
                    </div>
                  )}
                  {attemptCount > 0 && (
                    <div className="text-sm text-gray-600">
                      Attempts: {attemptCount}
                    </div>
                  )}
                </div>

                {/* Status Badge */}
                <div className="mb-4">
                  {status === 'passed' && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      Passed
                    </span>
                  )}
                  {status === 'failed_can_retake' && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                      Failed - Can Retake
                    </span>
                  )}
                  {status === 'failed_no_retake' && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                      Failed - No Retakes
                    </span>
                  )}
                  {status === 'available' && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      Available
                    </span>
                  )}
                </div>

                {/* Actions */}
                <div className="flex space-x-2">
                  {isInstructor ? (
                    <>
                      <button
                        onClick={() => onEditQuiz?.(quiz)}
                        className="flex-1 flex items-center justify-center px-3 py-2 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
                      >
                        <Edit className="w-4 h-4 mr-1" />
                        Edit
                      </button>
                      <button
                        onClick={(e) => handleDeleteQuiz(quiz.id, e)}
                        className="px-3 py-2 text-sm bg-red-100 text-red-700 rounded-md hover:bg-red-200"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => onTakeQuiz?.(quiz)}
                      disabled={status === 'failed_no_retake'}
                      className="flex-1 flex items-center justify-center px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                      <Play className="w-4 h-4 mr-1" />
                      {status === 'available' ? 'Take Quiz' :
                       status === 'passed' ? 'Retake' :
                       status === 'failed_can_retake' ? 'Retake' : 'Unavailable'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};