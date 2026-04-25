import { CheckCircle, XCircle, Clock, Trophy, RotateCcw } from 'lucide-react';
import { Quiz, QuizAttempt } from '../../types';

interface QuizResultsProps {
  quiz: Quiz;
  attempt: QuizAttempt;
  onRetake?: () => void;
  onClose: () => void;
}

export const QuizResults = ({ quiz, attempt, onRetake, onClose }: QuizResultsProps) => {
  const percentage = quiz.totalPoints > 0 ? Math.round((attempt.score / quiz.totalPoints) * 100) : 0;
  const passed = percentage >= quiz.passingScore;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getAnswerStatus = (questionId: string) => {
    const question = quiz.questions.find(q => q.id === questionId);
    const userAnswer = attempt.answers.find(a => a.questionId === questionId)?.answer;

    if (!question || !userAnswer) return 'unanswered';

    return userAnswer.toLowerCase().trim() === question.correctAnswer?.toLowerCase().trim()
      ? 'correct'
      : 'incorrect';
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      {/* Header */}
      <div className="text-center mb-8">
        <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 ${
          passed ? 'bg-green-100' : 'bg-red-100'
        }`}>
          {passed ? (
            <Trophy className="w-8 h-8 text-green-600" />
          ) : (
            <XCircle className="w-8 h-8 text-red-600" />
          )}
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{quiz.title}</h2>
        <p className="text-gray-600">Quiz Results</p>
      </div>

      {/* Score Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="text-center p-4 bg-gray-50 rounded-lg">
          <div className="text-2xl font-bold text-gray-900">{attempt.score}</div>
          <div className="text-sm text-gray-600">Points Earned</div>
        </div>
        <div className="text-center p-4 bg-gray-50 rounded-lg">
          <div className="text-2xl font-bold text-gray-900">{percentage}%</div>
          <div className="text-sm text-gray-600">Score</div>
        </div>
        <div className="text-center p-4 bg-gray-50 rounded-lg">
          <div className={`text-2xl font-bold ${passed ? 'text-green-600' : 'text-red-600'}`}>
            {passed ? 'PASSED' : 'FAILED'}
          </div>
          <div className="text-sm text-gray-600">Status</div>
        </div>
      </div>

      {/* Additional Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="flex items-center p-4 bg-blue-50 rounded-lg">
          <Clock className="w-5 h-5 text-blue-600 mr-3" />
          <div>
            <div className="font-medium text-gray-900">Time Spent</div>
            <div className="text-sm text-gray-600">{formatTime(attempt.timeSpent)}</div>
          </div>
        </div>
        <div className="flex items-center p-4 bg-purple-50 rounded-lg">
          <RotateCcw className="w-5 h-5 text-purple-600 mr-3" />
          <div>
            <div className="font-medium text-gray-900">Attempt</div>
            <div className="text-sm text-gray-600">#{attempt.attemptNumber}</div>
          </div>
        </div>
      </div>

      {/* Question Review */}
      {quiz.showAnswers && (
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Question Review</h3>
          <div className="space-y-4">
            {quiz.questions.map((question, index) => {
              const status = getAnswerStatus(question.id);
              const userAnswer = attempt.answers.find(a => a.questionId === question.id)?.answer;

              return (
                <div key={question.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center mb-2">
                        <span className="text-sm font-medium text-gray-500 mr-2">
                          Question {index + 1}
                        </span>
                        <span className="text-sm text-gray-500">
                          ({question.points} point{question.points !== 1 ? 's' : ''})
                        </span>
                      </div>
                      <p className="text-gray-900 mb-3">{question.question}</p>
                    </div>
                    <div className="ml-4">
                      {status === 'correct' ? (
                        <CheckCircle className="w-6 h-6 text-green-600" />
                      ) : status === 'incorrect' ? (
                        <XCircle className="w-6 h-6 text-red-600" />
                      ) : (
                        <div className="w-6 h-6 rounded-full border-2 border-gray-300" />
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div>
                      <span className="text-sm font-medium text-gray-700">Your Answer: </span>
                      <span className={`text-sm ${status === 'correct' ? 'text-green-600' : 'text-red-600'}`}>
                        {userAnswer || 'Not answered'}
                      </span>
                    </div>

                    {quiz.showAnswers && question.correctAnswer && (
                      <div>
                        <span className="text-sm font-medium text-gray-700">Correct Answer: </span>
                        <span className="text-sm text-green-600">{question.correctAnswer}</span>
                      </div>
                    )}

                    {question.type === 'multiple-choice' && question.options && (
                      <div className="mt-3">
                        <span className="text-sm font-medium text-gray-700">Options:</span>
                        <div className="mt-1 space-y-1">
                          {question.options.map((option, optionIndex) => (
                            <div
                              key={optionIndex}
                              className={`text-sm p-2 rounded ${
                                option === question.correctAnswer
                                  ? 'bg-green-100 text-green-800'
                                  : option === userAnswer && option !== question.correctAnswer
                                  ? 'bg-red-100 text-red-800'
                                  : 'bg-gray-50 text-gray-700'
                              }`}
                            >
                              {option}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex justify-center space-x-4">
        {onRetake && quiz.allowRetakes && (
          <button
            onClick={onRetake}
            className="flex items-center px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Retake Quiz
          </button>
        )}
        <button
          onClick={onClose}
          className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
        >
          Close
        </button>
      </div>

      {/* Passing Criteria */}
      <div className="mt-6 text-center text-sm text-gray-600">
        Passing Score: {quiz.passingScore}% | Your Score: {percentage}%
      </div>
    </div>
  );
};