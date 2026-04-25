import { useState, useEffect } from 'react';
import { Video, Plus, Calendar, Clock, Users, Play, Settings } from 'lucide-react';
import { LiveSession } from '../../types';
import { storage } from '../../utils/storage';

interface LiveSessionListProps {
  courseId: string;
  isInstructor?: boolean;
  onCreateSession?: () => void;
  onViewSession?: (session: LiveSession) => void;
  onJoinSession?: (session: LiveSession) => void;
}

export const LiveSessionList = ({
  courseId,
  isInstructor = false,
  onCreateSession,
  onViewSession,
  onJoinSession
}: LiveSessionListProps) => {
  const [sessions, setSessions] = useState<LiveSession[]>([]);

  useEffect(() => {
    loadSessions();
  }, [courseId]);

  const loadSessions = () => {
    const courseSessions = storage.getSessionsByCourse(courseId);
    setSessions(courseSessions);
  };

  const getSessionStatus = (session: LiveSession) => {
    const now = new Date();
    const scheduledTime = new Date(session.scheduledAt);
    const endTime = new Date(scheduledTime.getTime() + session.duration * 60000);

    if (now >= scheduledTime && now <= endTime) {
      return 'live';
    } else if (now > endTime) {
      return 'ended';
    } else {
      return 'scheduled';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getTimeUntilSession = (scheduledAt: string) => {
    const now = new Date();
    const scheduled = new Date(scheduledAt);
    const diffMs = scheduled.getTime() - now.getTime();

    if (diffMs <= 0) return 'Started';

    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    if (hours > 0) {
      return `Starts in ${hours}h ${minutes}m`;
    } else {
      return `Starts in ${minutes}m`;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Live Sessions</h2>
          <p className="text-gray-600">
            Join interactive live sessions with your instructor
          </p>
        </div>
        {isInstructor && onCreateSession && (
          <button
            onClick={onCreateSession}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Schedule Session
          </button>
        )}
      </div>

      {/* Sessions List */}
      {sessions.length === 0 ? (
        <div className="text-center py-12">
          <Video className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No live sessions scheduled</h3>
          <p className="text-gray-600">
            {isInstructor
              ? 'Schedule your first live session to connect with students.'
              : 'Check back later for upcoming live sessions.'
            }
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sessions.map((session) => {
            const status = getSessionStatus(session);
            const attendees = storage.getAttendanceBySession(session.id);

            return (
              <div
                key={session.id}
                className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
              >
                {/* Session Header */}
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {session.title}
                    </h3>
                    {session.description && (
                      <p className="text-gray-600 text-sm line-clamp-2 mb-3">
                        {session.description}
                      </p>
                    )}
                  </div>

                  {/* Status Badge */}
                  <div className="ml-4">
                    {status === 'live' && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 animate-pulse">
                        <div className="w-2 h-2 bg-red-500 rounded-full mr-1"></div>
                        LIVE
                      </span>
                    )}
                    {status === 'scheduled' && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        Scheduled
                      </span>
                    )}
                    {status === 'ended' && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        Ended
                      </span>
                    )}
                  </div>
                </div>

                {/* Session Details */}
                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <Calendar className="w-4 h-4 mr-2" />
                    <span>{formatDate(session.scheduledAt)}</span>
                  </div>

                  <div className="flex items-center text-sm text-gray-600">
                    <Clock className="w-4 h-4 mr-2" />
                    <span>{session.duration} minutes</span>
                  </div>

                  <div className="flex items-center text-sm text-gray-600">
                    <Users className="w-4 h-4 mr-2" />
                    <span>{attendees.length} attendee{attendees.length !== 1 ? 's' : ''}</span>
                  </div>

                  {status === 'scheduled' && (
                    <div className="text-sm text-blue-600 font-medium">
                      {getTimeUntilSession(session.scheduledAt)}
                    </div>
                  )}
                </div>

                {/* Instructor Info */}
                <div className="text-sm text-gray-600 mb-4">
                  <span className="font-medium">Instructor:</span> {session.instructorName}
                </div>

                {/* Actions */}
                <div className="flex space-x-2">
                  {isInstructor ? (
                    <>
                      <button
                        onClick={() => onViewSession?.(session)}
                        className="flex-1 flex items-center justify-center px-3 py-2 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
                      >
                        <Settings className="w-4 h-4 mr-1" />
                        Manage
                      </button>
                      {status === 'live' && (
                        <button
                          onClick={() => onJoinSession?.(session)}
                          className="px-3 py-2 text-sm bg-red-600 text-white rounded-md hover:bg-red-700"
                        >
                          Join Live
                        </button>
                      )}
                    </>
                  ) : (
                    <>
                      {status === 'live' && (
                        <button
                          onClick={() => onJoinSession?.(session)}
                          className="flex-1 flex items-center justify-center px-4 py-2 text-sm bg-red-600 text-white rounded-md hover:bg-red-700"
                        >
                          <Play className="w-4 h-4 mr-1" />
                          Join Live Session
                        </button>
                      )}
                      {status === 'ended' && session.recordingUrl && (
                        <button
                          onClick={() => window.open(session.recordingUrl, '_blank')}
                          className="flex-1 flex items-center justify-center px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700"
                        >
                          <Play className="w-4 h-4 mr-1" />
                          Watch Recording
                        </button>
                      )}
                      {status === 'scheduled' && (
                        <button
                          onClick={() => onViewSession?.(session)}
                          className="flex-1 flex items-center justify-center px-4 py-2 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
                        >
                          View Details
                        </button>
                      )}
                    </>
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