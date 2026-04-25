import { useState, useEffect } from 'react';
import { ArrowLeft, MessageSquare, ThumbsUp, Reply, Plus, Send, User } from 'lucide-react';
import { DiscussionForum, DiscussionPost, DiscussionReply, PostReaction } from '../../types';
import { storage } from '../../utils/storage';
import { useAuth } from '../../contexts/AuthContext';

interface DiscussionPostsProps {
  forum: DiscussionForum;
  onBack: () => void;
}

export const DiscussionPosts = ({ forum, onBack }: DiscussionPostsProps) => {
  const { user } = useAuth();
  const [posts, setPosts] = useState<DiscussionPost[]>([]);
  const [replies, setReplies] = useState<DiscussionReply[]>([]);
  const [reactions, setReactions] = useState<PostReaction[]>([]);
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostTitle, setNewPostTitle] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [showNewPostForm, setShowNewPostForm] = useState(false);

  useEffect(() => {
    loadPosts();
  }, [forum.id]);

  const loadPosts = () => {
    const forumPosts = storage.getPostsByForum(forum.id);
    setPosts(forumPosts);

    // Load all replies for these posts
    const allReplies: DiscussionReply[] = [];
    const allReactions: PostReaction[] = [];

    forumPosts.forEach(post => {
      const postReplies = storage.getRepliesByPost(post.id);
      allReplies.push(...postReplies);

      // Load reactions for post
      const postReactions = storage.getReactionsByPost(post.id);
      allReactions.push(...postReactions);

      // Load reactions for replies
      postReplies.forEach(reply => {
        const replyReactions = storage.getReactionsByPost(reply.id);
        allReactions.push(...replyReactions);
      });
    });

    setReplies(allReplies);
    setReactions(allReactions);
  };

  const handleCreatePost = () => {
    if (!user || !newPostContent.trim() || !newPostTitle.trim()) return;

    const post: DiscussionPost = {
      id: `post_${Date.now()}`,
      forumId: forum.id,
      courseId: forum.courseId,
      userId: user.id,
      userName: user.name,
      title: newPostTitle,
      content: newPostContent,
      isQuestion: false,
      tags: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    storage.saveDiscussionPost(post);
    setNewPostContent('');
    setNewPostTitle('');
    setShowNewPostForm(false);
    loadPosts();
  };

  const handleCreateReply = (postId: string, parentReplyId?: string) => {
    if (!user || !replyContent.trim()) return;

    const reply: DiscussionReply = {
      id: `reply_${Date.now()}`,
      postId,
      userId: user.id,
      userName: user.name,
      content: replyContent,
      parentReplyId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    storage.saveDiscussionReply(reply);
    setReplyContent('');
    setReplyingTo(null);
    loadPosts();
  };

  const handleReaction = (postId: string, replyId: string | undefined, type: 'like' | 'helpful' | 'disagree') => {
    if (!user) return;

    const existingReaction = reactions.find(r =>
      r.postId === postId && r.replyId === replyId && r.userId === user.id
    );

    if (existingReaction) {
      // Remove reaction if same type
      if (existingReaction.type === type) {
        // In a real app, you'd delete the reaction
        // For demo, we'll just reload
        loadPosts();
        return;
      }
      // Update reaction type
      const updatedReaction = { ...existingReaction, type };
      storage.savePostReaction(updatedReaction);
    } else {
      // Create new reaction
      const reaction: PostReaction = {
        id: `reaction_${Date.now()}`,
        postId,
        replyId,
        userId: user.id,
        type,
        createdAt: new Date().toISOString(),
      };
      storage.savePostReaction(reaction);
    }

    loadPosts();
  };

  const getReactionCount = (postId: string, replyId: string | undefined, type: string) => {
    return reactions.filter(r =>
      r.postId === postId && r.replyId === replyId && r.type === type
    ).length;
  };

  const hasUserReacted = (postId: string, replyId: string | undefined, type: string) => {
    return reactions.some(r =>
      r.postId === postId && r.replyId === replyId && r.userId === user?.id && r.type === type
    );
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

  const getPostReplies = (postId: string) => {
    return replies.filter(r => r.postId === postId && !r.parentReplyId);
  };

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
            <h1 className="text-2xl font-bold text-gray-900">{forum.title}</h1>
            <p className="text-gray-600">{posts.length} posts</p>
          </div>
        </div>

        <button
          onClick={() => setShowNewPostForm(!showNewPostForm)}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Post
        </button>
      </div>

      {/* New Post Form */}
      {showNewPostForm && (
        <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Create New Post</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Title
              </label>
              <input
                type="text"
                value={newPostTitle}
                onChange={(e) => setNewPostTitle(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Post title"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Content
              </label>
              <textarea
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Write your post content here..."
              />
            </div>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowNewPostForm(false)}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleCreatePost}
                disabled={!newPostTitle.trim() || !newPostContent.trim()}
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                <Send className="w-4 h-4 mr-2" />
                Post
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Posts List */}
      {posts.length === 0 ? (
        <div className="text-center py-12">
          <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No posts yet</h3>
          <p className="text-gray-600">Be the first to start a discussion!</p>
        </div>
      ) : (
        <div className="space-y-6">
          {posts.map((post) => {
            const postReplies = getPostReplies(post.id);

            return (
              <div key={post.id} className="bg-white border border-gray-200 rounded-lg p-6">
                {/* Post Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                      <User className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{post.userName}</p>
                      <p className="text-sm text-gray-600">{formatDate(post.createdAt)}</p>
                    </div>
                  </div>
                </div>

                {/* Post Content */}
                <div className="mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{post.title}</h3>
                  <p className="text-gray-700 whitespace-pre-wrap">{post.content}</p>
                </div>

                {/* Post Actions */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <button
                      onClick={() => setReplyingTo(replyingTo === post.id ? null : post.id)}
                      className="flex items-center text-gray-600 hover:text-gray-900"
                    >
                      <Reply className="w-4 h-4 mr-1" />
                      Reply
                    </button>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleReaction(post.id, undefined, 'like')}
                        className={`flex items-center ${hasUserReacted(post.id, undefined, 'like') ? 'text-blue-600' : 'text-gray-600 hover:text-gray-900'}`}
                      >
                        <ThumbsUp className="w-4 h-4 mr-1" />
                        {getReactionCount(post.id, undefined, 'like')}
                      </button>
                    </div>
                  </div>

                  <span className="text-sm text-gray-500">
                    {postReplies.length} repl{postReplies.length !== 1 ? 'ies' : 'y'}
                  </span>
                </div>

                {/* Reply Form */}
                {replyingTo === post.id && (
                  <div className="mt-4 pl-4 border-l-2 border-gray-200">
                    <textarea
                      value={replyContent}
                      onChange={(e) => setReplyContent(e.target.value)}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Write your reply..."
                    />
                    <div className="flex justify-end space-x-2 mt-2">
                      <button
                        onClick={() => setReplyingTo(null)}
                        className="px-3 py-1 text-sm text-gray-600 hover:text-gray-900"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleCreateReply(post.id)}
                        disabled={!replyContent.trim()}
                        className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                      >
                        Reply
                      </button>
                    </div>
                  </div>
                )}

                {/* Replies */}
                {postReplies.length > 0 && (
                  <div className="mt-6 space-y-4">
                    {postReplies.map((reply) => (
                      <div key={reply.id} className="pl-4 border-l-2 border-gray-100">
                        <div className="flex items-center mb-2">
                          <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center mr-3">
                            <User className="w-4 h-4 text-gray-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 text-sm">{reply.userName}</p>
                            <p className="text-xs text-gray-600">{formatDate(reply.createdAt)}</p>
                          </div>
                        </div>
                        <p className="text-gray-700 text-sm mb-2">{reply.content}</p>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleReaction(reply.postId, reply.id, 'like')}
                            className={`flex items-center text-xs ${hasUserReacted(reply.postId, reply.id, 'like') ? 'text-blue-600' : 'text-gray-600 hover:text-gray-900'}`}
                          >
                            <ThumbsUp className="w-3 h-3 mr-1" />
                            {getReactionCount(reply.postId, reply.id, 'like')}
                          </button>
                        </div>
                      </div>
                    ))}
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