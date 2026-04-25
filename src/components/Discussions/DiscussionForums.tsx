import { useState, useEffect } from 'react';
import { MessageSquare, Plus, Eye, EyeOff } from 'lucide-react';
import { DiscussionForum } from '../../types';
import { storage } from '../../utils/storage';

interface DiscussionForumProps {
  courseId: string;
  lessonId?: string;
  isInstructor?: boolean;
  onCreateForum?: () => void;
  onViewForum?: (forum: DiscussionForum) => void;
}

export const DiscussionForums = ({
  courseId,
  lessonId,
  isInstructor = false,
  onCreateForum,
  onViewForum
}: DiscussionForumProps) => {
  const [forums, setForums] = useState<DiscussionForum[]>([]);
  const [forumStats, setForumStats] = useState<Record<string, { postCount: number; lastActivity: string }>>({});

  useEffect(() => {
    loadForums();
  }, [courseId, lessonId]);

  const loadForums = () => {
    const courseForums = storage.getForumsByCourse(courseId);
    const filteredForums = lessonId
      ? courseForums.filter(f => f.lessonId === lessonId)
      : courseForums.filter(f => !f.lessonId);

    setForums(filteredForums);

    // Calculate stats for each forum
    const stats: Record<string, { postCount: number; lastActivity: string }> = {};
    filteredForums.forEach(forum => {
      const posts = storage.getPostsByForum(forum.id);
      const lastPost = posts.sort((a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )[0];

      stats[forum.id] = {
        postCount: posts.length,
        lastActivity: lastPost ? lastPost.createdAt : forum.createdAt
      };
    });
    setForumStats(stats);
  };

  const toggleForumVisibility = (forumId: string) => {
    const forum = forums.find(f => f.id === forumId);
    if (forum) {
      const updatedForum = { ...forum, isActive: !forum.isActive };
      storage.saveDiscussionForum(updatedForum);
      loadForums();
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

    if (diffInHours < 24) {
      return diffInHours < 1 ? 'Just now' : `${diffInHours}h ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Discussion Forums</h2>
          <p className="text-gray-600">
            {lessonId ? 'Lesson-specific discussions' : 'Course-wide discussions'}
          </p>
        </div>
        {isInstructor && onCreateForum && (
          <button
            onClick={onCreateForum}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Forum
          </button>
        )}
      </div>

      {/* Forums List */}
      {forums.length === 0 ? (
        <div className="text-center py-12">
          <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No discussion forums</h3>
          <p className="text-gray-600">
            {isInstructor
              ? 'Create the first forum to encourage student interaction.'
              : 'Check back later for discussion topics from your instructor.'
            }
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {forums.map((forum) => {
            const stats = forumStats[forum.id] || { postCount: 0, lastActivity: forum.createdAt };

            return (
              <div
                key={forum.id}
                onClick={() => forum.isActive && onViewForum?.(forum)}
                className={`bg-white border rounded-lg p-6 hover:shadow-md transition-shadow ${
                  forum.isActive ? 'cursor-pointer border-gray-200' : 'border-gray-100 opacity-60'
                }`}
              >
                {/* Forum Header */}
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      {forum.title}
                    </h3>
                    {forum.description && (
                      <p className="text-gray-600 text-sm line-clamp-2">
                        {forum.description}
                      </p>
                    )}
                  </div>

                  {/* Status */}
                  <div className="ml-4">
                    {forum.isActive ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        Inactive
                      </span>
                    )}
                  </div>
                </div>

                {/* Forum Stats */}
                <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
                  <div className="flex items-center">
                    <MessageSquare className="w-4 h-4 mr-1" />
                    <span>{stats.postCount} posts</span>
                  </div>
                  <div className="text-xs">
                    Last activity: {formatDate(stats.lastActivity)}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex justify-between items-center">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onViewForum?.(forum);
                    }}
                    disabled={!forum.isActive}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium disabled:text-gray-400 disabled:cursor-not-allowed"
                  >
                    View Discussion →
                  </button>

                  {isInstructor && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleForumVisibility(forum.id);
                      }}
                      className="flex items-center text-sm text-gray-600 hover:text-gray-900"
                    >
                      {forum.isActive ? (
                        <>
                          <EyeOff className="w-4 h-4 mr-1" />
                          Hide
                        </>
                      ) : (
                        <>
                          <Eye className="w-4 h-4 mr-1" />
                          Show
                        </>
                      )}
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