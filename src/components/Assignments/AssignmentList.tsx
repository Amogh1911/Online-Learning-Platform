import { useState, useEffect } from 'react';
import { Plus, FileText, Calendar, Clock, AlertCircle, User } from 'lucide-react';
import { Assignment, Submission } from '../../types';
import { storage } from '../../utils/storage';
import { useAuth } from '../../contexts/AuthContext';

interface AssignmentListProps {
  courseId: string;
  isInstructor?: boolean;
  onCreateAssignment?: () => void;
  onViewAssignment?: (assignment: Assignment) => void;
}

export const AssignmentList = ({
  courseId,
  isInstructor = false,
  onCreateAssignment,
  onViewAssignment
}: AssignmentListProps) => {
  const { user } = useAuth();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);

  useEffect(() => {
    loadAssignments();
    if (user) {
      loadSubmissions();
    }
  }, [courseId, user]);

  const loadAssignments = () => {
    const courseAssignments = storage.getAssignmentsByCourse(courseId);
    setAssignments(courseAssignments);
  };

  const loadSubmissions = () => {
    if (!user) return;
    const userSubmissions = assignments.flatMap(assignment =>
      storage.getUserSubmission(user.id, assignment.id) || []
    ).filter(Boolean) as Submission[];
    setSubmissions(userSubmissions);
  };

  const getSubmissionStatus = (assignment: Assignment) => {
    if (!user) return 'not-submitted';

    const submission = submissions.find(s => s.assignmentId === assignment.id);
    if (!submission) return 'not-submitted';

    const dueDate = new Date(assignment.dueDate);
    const submittedDate = new Date(submission.submittedAt);
    const isLate = submittedDate > dueDate;

    return {
      status: submission.status,
      isLate,
      submittedAt: submission.submittedAt
    };
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getDaysUntilDue = (dueDate: string) => {
    const now = new Date();
    const due = new Date(dueDate);
    const diffTime = due.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return { days: Math.abs(diffDays), overdue: true };
    return { days: diffDays, overdue: false };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Assignments</h2>
          <p className="text-gray-600">
            {isInstructor
              ? 'Create and manage assignments for your students'
              : 'Complete assignments and track your progress'
            }
          </p>
        </div>
        {isInstructor && onCreateAssignment && (
          <button
            onClick={onCreateAssignment}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Assignment
          </button>
        )}
      </div>

      {/* Assignment List */}
      {assignments.length === 0 ? (
        <div className="text-center py-12">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No assignments available</h3>
          <p className="text-gray-600">
            {isInstructor
              ? 'Create your first assignment to engage your students.'
              : 'Check back later for assignments from your instructor.'
            }
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {assignments.map((assignment) => {
            const submissionInfo = getSubmissionStatus(assignment);
            const { days, overdue } = getDaysUntilDue(assignment.dueDate);

            return (
              <div
                key={assignment.id}
                onClick={() => onViewAssignment?.(assignment)}
                className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {assignment.title}
                    </h3>
                    {assignment.description && (
                      <p className="text-gray-600 mb-3 line-clamp-2">
                        {assignment.description}
                      </p>
                    )}
                  </div>

                  {/* Status Badge */}
                  <div className="ml-4">
                    {isInstructor ? (
                      <div className="text-right">
                        <div className="text-sm text-gray-500 mb-1">
                          {storage.getSubmissionsByAssignment(assignment.id).length} submissions
                        </div>
                      </div>
                    ) : (
                      <div className="text-right">
                        {submissionInfo === 'not-submitted' ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                            Not Submitted
                          </span>
                        ) : submissionInfo.status === 'submitted' ? (
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            submissionInfo.isLate
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-green-100 text-green-800'
                          }`}>
                            {submissionInfo.isLate ? 'Late Submission' : 'Submitted'}
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            Draft
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Assignment Details */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <Calendar className="w-4 h-4 mr-2" />
                    <span>Due: {formatDate(assignment.dueDate)}</span>
                  </div>

                  <div className="flex items-center text-sm text-gray-600">
                    <Clock className="w-4 h-4 mr-2" />
                    <span>
                      {overdue
                        ? `${days} day${days !== 1 ? 's' : ''} overdue`
                        : `${days} day${days !== 1 ? 's' : ''} left`
                      }
                    </span>
                  </div>

                  <div className="flex items-center text-sm text-gray-600">
                    <User className="w-4 h-4 mr-2" />
                    <span>{assignment.weight}% of grade</span>
                  </div>
                </div>

                {/* Submission Info for Students */}
                {!isInstructor && submissionInfo !== 'not-submitted' && (
                  <div className="text-sm text-gray-600">
                    Submitted: {formatDate(submissionInfo.submittedAt)}
                  </div>
                )}

                {/* Due Date Warning */}
                {days <= 3 && !overdue && !isInstructor && submissionInfo === 'not-submitted' && (
                  <div className="flex items-center mt-3 text-orange-600">
                    <AlertCircle className="w-4 h-4 mr-1" />
                    <span className="text-sm">Due soon</span>
                  </div>
                )}

                {overdue && !isInstructor && submissionInfo === 'not-submitted' && (
                  <div className="flex items-center mt-3 text-red-600">
                    <AlertCircle className="w-4 h-4 mr-1" />
                    <span className="text-sm">Overdue</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};