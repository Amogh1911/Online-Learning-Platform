import { useState, useEffect } from 'react';
import { ArrowLeft, Upload, FileText, Calendar, Clock, CheckCircle, AlertCircle, Save } from 'lucide-react';
import { Assignment, Submission } from '../../types';
import { storage } from '../../utils/storage';
import { useAuth } from '../../contexts/AuthContext';

interface AssignmentDetailProps {
  assignment: Assignment;
  isInstructor?: boolean;
  onBack: () => void;
}

export const AssignmentDetail = ({ assignment, isInstructor = false, onBack }: AssignmentDetailProps) => {
  const { user } = useAuth();
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [textSubmission, setTextSubmission] = useState('');
  const [fileUrls, setFileUrls] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [allSubmissions, setAllSubmissions] = useState<Submission[]>([]);

  useEffect(() => {
    if (user) {
      loadSubmission();
    }
    if (isInstructor) {
      loadAllSubmissions();
    }
  }, [assignment.id, user, isInstructor]);

  const loadSubmission = () => {
    if (!user) return;
    const userSubmission = storage.getUserSubmission(user.id, assignment.id);
    if (userSubmission) {
      setSubmission(userSubmission);
      setTextSubmission(userSubmission.submissionContent.text || '');
      setFileUrls(userSubmission.submissionContent.fileUrls || []);
    }
  };

  const loadAllSubmissions = () => {
    const submissions = storage.getSubmissionsByAssignment(assignment.id);
    setAllSubmissions(submissions);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    // In a real app, you'd upload to a server and get URLs back
    // For demo purposes, we'll simulate file URLs
    const newUrls = Array.from(files).map(file =>
      `uploaded_${Date.now()}_${file.name}`
    );
    setFileUrls(prev => [...prev, ...newUrls]);
  };

  const removeFile = (index: number) => {
    setFileUrls(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!user || isSubmitting) return;

    setIsSubmitting(true);

    const dueDate = new Date(assignment.dueDate);
    const now = new Date();
    const isLate = now > dueDate;

    const submissionData: Submission = {
      id: submission?.id || `submission_${Date.now()}`,
      assignmentId: assignment.id,
      userId: user.id,
      courseId: assignment.courseId,
      submissionContent: {
        text: textSubmission,
        fileUrls: fileUrls,
      },
      submittedAt: new Date().toISOString(),
      status: 'submitted',
      lateSubmission: isLate,
    };

    storage.saveSubmission(submissionData);
    setSubmission(submissionData);
    setIsSubmitting(false);
  };

  const handleSaveDraft = () => {
    if (!user) return;

    const draftSubmission: Submission = {
      id: submission?.id || `submission_${Date.now()}`,
      assignmentId: assignment.id,
      userId: user.id,
      courseId: assignment.courseId,
      submissionContent: {
        text: textSubmission,
        fileUrls: fileUrls,
      },
      submittedAt: new Date().toISOString(),
      status: 'draft',
      lateSubmission: false,
    };

    storage.saveSubmission(draftSubmission);
    setSubmission(draftSubmission);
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

  const getDaysUntilDue = () => {
    const now = new Date();
    const due = new Date(assignment.dueDate);
    const diffTime = due.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return { days: Math.abs(diffDays), overdue: true };
    return { days: diffDays, overdue: false };
  };

  const { days, overdue } = getDaysUntilDue();

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="flex items-center mb-6">
        <button
          onClick={onBack}
          className="flex items-center text-gray-600 hover:text-gray-900 mr-4"
        >
          <ArrowLeft className="w-5 h-5 mr-1" />
          Back
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{assignment.title}</h1>
          <p className="text-gray-600">Assignment Details</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Assignment Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Description */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Assignment Description</h2>
            <div className="prose max-w-none">
              <p className="text-gray-700 whitespace-pre-wrap">{assignment.description}</p>
            </div>
            {assignment.instructions && (
              <div className="mt-4">
                <h3 className="font-medium text-gray-900 mb-2">Instructions</h3>
                <p className="text-gray-700 whitespace-pre-wrap">{assignment.instructions}</p>
              </div>
            )}
          </div>

          {/* Student Submission Form */}
          {!isInstructor && (
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Your Submission</h2>

              {/* Text Submission */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Text Response
                </label>
                <textarea
                  value={textSubmission}
                  onChange={(e) => setTextSubmission(e.target.value)}
                  rows={6}
                  placeholder="Write your response here..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={submission?.status === 'submitted'}
                />
              </div>

              {/* File Upload */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  File Attachments
                </label>
                <div className="space-y-2">
                  {fileUrls.map((url, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <div className="flex items-center">
                        <FileText className="w-4 h-4 mr-2 text-gray-500" />
                        <span className="text-sm text-gray-700">{url.split('_').slice(2).join('_')}</span>
                      </div>
                      {submission?.status !== 'submitted' && (
                        <button
                          onClick={() => removeFile(index)}
                          className="text-red-500 hover:text-red-700"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                  {submission?.status !== 'submitted' && (
                    <div>
                      <input
                        type="file"
                        multiple
                        onChange={handleFileUpload}
                        accept={assignment.fileTypesAllowed?.join(',') || '*'}
                        className="hidden"
                        id="file-upload"
                      />
                      <label
                        htmlFor="file-upload"
                        className="flex items-center justify-center w-full p-4 border-2 border-dashed border-gray-300 rounded-md hover:border-gray-400 cursor-pointer"
                      >
                        <Upload className="w-5 h-5 mr-2 text-gray-500" />
                        <span className="text-sm text-gray-600">Click to upload files</span>
                      </label>
                      {assignment.fileTypesAllowed && (
                        <p className="text-xs text-gray-500 mt-1">
                          Allowed types: {assignment.fileTypesAllowed.join(', ')}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Submission Actions */}
              {submission?.status !== 'submitted' && (
                <div className="flex space-x-4">
                  <button
                    onClick={handleSaveDraft}
                    className="flex items-center px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    Save Draft
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={isSubmitting || (!textSubmission.trim() && fileUrls.length === 0)}
                    className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? 'Submitting...' : 'Submit Assignment'}
                  </button>
                </div>
              )}

              {submission?.status === 'submitted' && (
                <div className="flex items-center text-green-600">
                  <CheckCircle className="w-5 h-5 mr-2" />
                  <span>Submitted on {formatDate(submission.submittedAt)}</span>
                  {submission.lateSubmission && (
                    <span className="ml-2 text-orange-600">(Late submission)</span>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Instructor View - All Submissions */}
          {isInstructor && (
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Student Submissions ({allSubmissions.length})
              </h2>
              {allSubmissions.length === 0 ? (
                <p className="text-gray-600">No submissions yet.</p>
              ) : (
                <div className="space-y-3">
                  {allSubmissions.map((sub) => (
                    <div key={sub.id} className="border border-gray-200 rounded p-3">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-medium text-gray-900">
                            Student ID: {sub.userId}
                          </p>
                          <p className="text-sm text-gray-600">
                            Submitted: {formatDate(sub.submittedAt)}
                            {sub.lateSubmission && (
                              <span className="ml-2 text-orange-600">(Late)</span>
                            )}
                          </p>
                        </div>
                        <span className={`px-2 py-1 rounded text-xs ${
                          sub.status === 'submitted'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {sub.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Assignment Details */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Assignment Details</h3>
            <div className="space-y-3">
              <div className="flex items-center text-sm">
                <Calendar className="w-4 h-4 mr-2 text-gray-500" />
                <span>Due: {formatDate(assignment.dueDate)}</span>
              </div>

              <div className="flex items-center text-sm">
                <Clock className="w-4 h-4 mr-2 text-gray-500" />
                <span>
                  {overdue
                    ? `${days} day${days !== 1 ? 's' : ''} overdue`
                    : `${days} day${days !== 1 ? 's' : ''} left`
                  }
                </span>
              </div>

              <div className="text-sm">
                <span className="font-medium">Weight:</span> {assignment.weight}% of final grade
              </div>

              {assignment.fileTypesAllowed && (
                <div className="text-sm">
                  <span className="font-medium">Allowed file types:</span>{' '}
                  {assignment.fileTypesAllowed.join(', ')}
                </div>
              )}

              {assignment.maxFileSize && (
                <div className="text-sm">
                  <span className="font-medium">Max file size:</span>{' '}
                  {Math.round(assignment.maxFileSize / (1024 * 1024))}MB
                </div>
              )}
            </div>

            {/* Due Date Warning */}
            {days <= 3 && !overdue && !isInstructor && (
              <div className="flex items-center mt-4 p-3 bg-orange-50 rounded">
                <AlertCircle className="w-4 h-4 mr-2 text-orange-600" />
                <span className="text-sm text-orange-800">Due soon!</span>
              </div>
            )}

            {overdue && !isInstructor && (
              <div className="flex items-center mt-4 p-3 bg-red-50 rounded">
                <AlertCircle className="w-4 h-4 mr-2 text-red-600" />
                <span className="text-sm text-red-800">Assignment is overdue</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};