import { useState, useEffect } from 'react';
import { ArrowLeft, Plus, Play, Edit, Trash2, FileText, MessageSquare, Users } from 'lucide-react';
import { LiveSession, LiveSessionContent, SessionAttendance } from '../../types';
import { storage } from '../../utils/storage';

interface LiveSessionDetailProps {
  session: LiveSession;
  isInstructor?: boolean;
  onBack: () => void;
  onJoinSession?: (session: LiveSession) => void;
}

export const LiveSessionDetail = ({ session, isInstructor = false, onBack, onJoinSession }: LiveSessionDetailProps) => {
  const [content, setContent] = useState<LiveSessionContent[]>([]);
  const [attendance, setAttendance] = useState<SessionAttendance[]>([]);
  const [showAddContent, setShowAddContent] = useState(false);
  const [newContent, setNewContent] = useState({
    type: 'presentation' as LiveSessionContent['type'],
    title: '',
    content: '',
    duration: 0,
  });

  useEffect(() => {
    loadContent();
    loadAttendance();
  }, [session.id]);

  const loadContent = () => {
    // In a real app, content would be stored separately
    // For demo, we'll use the session's sessionContent array
    setContent(session.sessionContent || []);
  };

  const loadAttendance = () => {
    const sessionAttendance = storage.getAttendanceBySession(session.id);
    setAttendance(sessionAttendance);
  };

  const addContent = () => {
    if (!newContent.title.trim()) return;

    const contentItem: LiveSessionContent = {
      id: `content_${Date.now()}`,
      sessionId: session.id,
      type: newContent.type,
      title: newContent.title,
      content: newContent.content,
      order: content.length + 1,
      duration: newContent.duration,
      createdAt: new Date().toISOString(),
    };

    const updatedContent = [...content, contentItem];
    setContent(updatedContent);

    // Update session with new content
    const updatedSession = { ...session, sessionContent: updatedContent };
    storage.saveLiveSession(updatedSession);

    setNewContent({ type: 'presentation', title: '', content: '', duration: 0 });
    setShowAddContent(false);
  };

  const removeContent = (contentId: string) => {
    const updatedContent = content.filter(c => c.id !== contentId);
    setContent(updatedContent);

    const updatedSession = { ...session, sessionContent: updatedContent };
    storage.saveLiveSession(updatedSession);
  };

  const getSessionStatus = () => {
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

  const getContentIcon = (type: LiveSessionContent['type']) => {
    switch (type) {
      case 'presentation': return <FileText className="w-5 h-5" />;
      case 'whiteboard': return <Edit className="w-5 h-5" />;
      case 'poll': return <MessageSquare className="w-5 h-5" />;
      case 'q&a': return <MessageSquare className="w-5 h-5" />;
      case 'breakout-room': return <Users className="w-5 h-5" />;
      default: return <FileText className="w-5 h-5" />;
    }
  };

  const status = getSessionStatus();

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <button
            onClick={onBack}
            className="flex items-center text-gray-600 hover:text-gray-900 mr-4"
          >
            <ArrowLeft className="w-5 h-5 mr-1" />
            Back
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{session.title}</h1>
            <p className="text-gray-600">Live Session Details</p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          {status === 'live' && (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
              <div className="w-2 h-2 bg-red-500 rounded-full mr-2 animate-pulse"></div>
              LIVE NOW
            </span>
          )}
          {status === 'scheduled' && (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
              Scheduled
            </span>
          )}
          {status === 'ended' && (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800">
              Ended
            </span>
          )}

          {(status === 'live' || (status === 'scheduled' && !isInstructor)) && (
            <button
              onClick={() => onJoinSession?.(session)}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              <Play className="w-4 h-4 mr-2" />
              {status === 'live' ? 'Join Live Session' : 'Preview Session'}
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Session Description */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Session Overview</h2>
            <p className="text-gray-700 mb-4">{session.description}</p>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium text-gray-900">Date & Time:</span>
                <p className="text-gray-600">{formatDate(session.scheduledAt)}</p>
              </div>
              <div>
                <span className="font-medium text-gray-900">Duration:</span>
                <p className="text-gray-600">{session.duration} minutes</p>
              </div>
              <div>
                <span className="font-medium text-gray-900">Instructor:</span>
                <p className="text-gray-600">{session.instructorName}</p>
              </div>
              <div>
                <span className="font-medium text-gray-900">Attendees:</span>
                <p className="text-gray-600">{attendance.length}</p>
              </div>
            </div>
          </div>

          {/* Session Content */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Session Content</h2>
              {isInstructor && (
                <button
                  onClick={() => setShowAddContent(!showAddContent)}
                  className="flex items-center px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add Content
                </button>
              )}
            </div>

            {/* Add Content Form */}
            {showAddContent && (
              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <h3 className="font-medium text-gray-900 mb-3">Add Session Content</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Content Type
                    </label>
                    <select
                      value={newContent.type}
                      onChange={(e) => setNewContent(prev => ({ ...prev, type: e.target.value as LiveSessionContent['type'] }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="presentation">Presentation</option>
                      <option value="whiteboard">Whiteboard</option>
                      <option value="poll">Poll</option>
                      <option value="q&a">Q&A</option>
                      <option value="breakout-room">Breakout Room</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Duration (minutes)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={newContent.duration}
                      onChange={(e) => setNewContent(prev => ({ ...prev, duration: Number(e.target.value) }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Title
                  </label>
                  <input
                    type="text"
                    value={newContent.title}
                    onChange={(e) => setNewContent(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Content title"
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Content/URL
                  </label>
                  <input
                    type="text"
                    value={newContent.content}
                    onChange={(e) => setNewContent(prev => ({ ...prev, content: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="URL, description, or content details"
                  />
                </div>
                <div className="flex justify-end space-x-2">
                  <button
                    onClick={() => setShowAddContent(false)}
                    className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={addContent}
                    disabled={!newContent.title.trim()}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    Add Content
                  </button>
                </div>
              </div>
            )}

            {/* Content List */}
            {content.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No content planned for this session yet.
              </div>
            ) : (
              <div className="space-y-3">
                {content.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                        {getContentIcon(item.type)}
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">{item.title}</h4>
                        <p className="text-sm text-gray-600 capitalize">{item.type.replace('-', ' ')}</p>
                        {item.duration && (
                          <p className="text-xs text-gray-500">{item.duration} minutes</p>
                        )}
                      </div>
                    </div>

                    {isInstructor && (
                      <button
                        onClick={() => removeContent(item.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Session Settings */}
          {isInstructor && (
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Session Settings</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Meeting URL
                  </label>
                  <input
                    type="url"
                    value={session.meetingUrl || ''}
                    onChange={(e) => {
                      const updatedSession = { ...session, meetingUrl: e.target.value };
                      storage.saveLiveSession(updatedSession);
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Zoom, Google Meet URL"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Recording URL
                  </label>
                  <input
                    type="url"
                    value={session.recordingUrl || ''}
                    onChange={(e) => {
                      const updatedSession = { ...session, recordingUrl: e.target.value };
                      storage.saveLiveSession(updatedSession);
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Recording URL (after session)"
                  />
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="recorded"
                    checked={session.isRecorded}
                    onChange={(e) => {
                      const updatedSession = { ...session, isRecorded: e.target.checked };
                      storage.saveLiveSession(updatedSession);
                    }}
                    className="mr-2"
                  />
                  <label htmlFor="recorded" className="text-sm text-gray-700">
                    Session will be recorded
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Attendance */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Attendance ({attendance.length})</h3>
            {attendance.length === 0 ? (
              <p className="text-sm text-gray-600">No attendees yet</p>
            ) : (
              <div className="space-y-2">
                {attendance.slice(0, 5).map((attendee) => (
                  <div key={attendee.id} className="flex items-center justify-between text-sm">
                    <span className="text-gray-700">Student {attendee.userId.slice(-4)}</span>
                    <span className="text-gray-500">{Math.round(attendee.totalTime)}m</span>
                  </div>
                ))}
                {attendance.length > 5 && (
                  <p className="text-sm text-gray-500">+{attendance.length - 5} more</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};