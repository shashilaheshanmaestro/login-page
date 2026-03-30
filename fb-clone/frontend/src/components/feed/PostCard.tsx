import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

interface PostCardProps {
  post: any;
  onDelete?: () => void;
}

const REACTIONS = [
  { type: 'like', emoji: '👍', label: 'Like', color: '#1877F2' },
  { type: 'love', emoji: '❤️', label: 'Love', color: '#E41E3F' },
  { type: 'haha', emoji: '😄', label: 'Haha', color: '#F7971E' },
  { type: 'wow', emoji: '😮', label: 'Wow', color: '#F7971E' },
  { type: 'sad', emoji: '😢', label: 'Sad', color: '#F7971E' },
  { type: 'angry', emoji: '😠', label: 'Angry', color: '#E41E3F' },
];

const PostCard = ({ post, onDelete }: PostCardProps) => {
  const { user } = useAuth();
  const [showReactions, setShowReactions] = useState(false);
  const [comments, setComments] = useState<any[]>([]);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [localPost, setLocalPost] = useState(post);
  const [showMenu, setShowMenu] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const myReaction = localPost.reactions?.find((r: any) => r.user === user?._id || r.user?._id === user?._id);

  const handleReact = async (reactionType: string) => {
    try {
      const res = await api.post(`/posts/${localPost._id}/react`, { reaction: reactionType });
      setLocalPost(res.data);
    } catch {}
    setShowReactions(false);
  };

  const loadComments = async () => {
    if (!showComments) {
      try {
        const res = await api.get(`/comments/post/${localPost._id}`);
        setComments(res.data);
      } catch {}
    }
    setShowComments(!showComments);
  };

  const submitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      const res = await api.post(`/comments/post/${localPost._id}`, { content: commentText });
      setComments([res.data, ...comments]);
      setCommentText('');
    } catch {}
  };

  const deletePost = async () => {
    try {
      await api.delete(`/posts/${localPost._id}`);
      onDelete?.();
    } catch {}
  };

  const reactionCount = localPost.reactions?.length || 0;
  const commentCount = localPost.comments?.length || 0;
  const shareCount = localPost.shares?.length || 0;

  const timeAgo = (date: string) => {
    const now = new Date();
    const then = new Date(date);
    const diffMs = now.getTime() - then.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays}d`;
    return then.toLocaleDateString();
  };

  return (
    <div className="card" style={{ marginBottom: '12px', padding: '0', overflow: 'visible' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', padding: '12px 16px', gap: '8px' }}>
        <Link to={`/profile/${localPost.author?._id}`}>
          <img
            src={localPost.author?.avatar || 'https://i.pravatar.cc/150'}
            alt=""
            className="avatar avatar-md"
          />
        </Link>
        <div style={{ flex: 1 }}>
          <Link to={`/profile/${localPost.author?._id}`} style={{ fontWeight: 600, fontSize: '15px' }}>
            {localPost.author?.firstName} {localPost.author?.lastName}
          </Link>
          {localPost.feeling && <span style={{ fontSize: '14px' }}> is feeling {localPost.feeling}</span>}
          <div style={{ fontSize: '13px', color: 'var(--fb-text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
            {timeAgo(localPost.createdAt)} · {localPost.privacy === 'public' ? '🌐' : '👥'}
          </div>
        </div>
        {localPost.author?._id === user?._id && (
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setShowMenu(!showMenu)}
              style={{
                width: '36px', height: '36px', borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '20px',
              }}
              onMouseEnter={e => (e.currentTarget.style.background = 'var(--fb-hover)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            >
              ···
            </button>
            {showMenu && (
              <div className="card" style={{ position: 'absolute', right: 0, top: '40px', width: '200px', zIndex: 10 }}>
                <button
                  onClick={deletePost}
                  style={{
                    width: '100%', textAlign: 'left', padding: '10px 16px',
                    fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px',
                    color: '#E41E3F', fontWeight: 600,
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'var(--fb-hover)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                >
                  🗑️ Delete post
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Content */}
      {localPost.content && (
        <div style={{ padding: '0 16px 12px', fontSize: localPost.content.length > 200 ? '15px' : '20px', lineHeight: 1.4 }}>
          {localPost.content}
        </div>
      )}

      {/* Images */}
      {localPost.images?.length > 0 && (
        <div style={{ position: 'relative', background: '#000' }}>
          <img
            src={localPost.images[currentImageIndex]}
            alt=""
            style={{ width: '100%', maxHeight: '500px', objectFit: 'cover', display: 'block' }}
          />
          {localPost.images.length > 1 && (
            <div style={{ position: 'absolute', bottom: '8px', right: '8px', display: 'flex', gap: '4px' }}>
              {localPost.images.map((_: any, idx: number) => (
                <div
                  key={idx}
                  onClick={() => setCurrentImageIndex(idx)}
                  style={{
                    width: '8px', height: '8px', borderRadius: '50%',
                    background: idx === currentImageIndex ? 'white' : 'rgba(255,255,255,0.5)',
                    cursor: 'pointer',
                  }}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Stats Bar */}
      {(reactionCount > 0 || commentCount > 0 || shareCount > 0) && (
        <div style={{ padding: '8px 16px', display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: 'var(--fb-text-secondary)' }}>
          {reactionCount > 0 && (
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span>👍❤️</span> {reactionCount}
            </span>
          )}
          <div style={{ display: 'flex', gap: '8px', marginLeft: 'auto' }}>
            {commentCount > 0 && <span>{commentCount} comments</span>}
            {shareCount > 0 && <span>{shareCount} shares</span>}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div style={{ borderTop: '1px solid var(--fb-border)', borderBottom: '1px solid var(--fb-border)', padding: '4px 8px', display: 'flex', gap: '4px' }}>
        {/* Like/React button */}
        <div style={{ position: 'relative', flex: 1 }}>
          <button
            onMouseEnter={() => setShowReactions(true)}
            onMouseLeave={() => setShowReactions(false)}
            onClick={() => handleReact(myReaction ? myReaction.reaction : 'like')}
            style={{
              width: '100%', padding: '8px', borderRadius: '6px',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
              fontSize: '14px', fontWeight: 600,
              color: myReaction ? REACTIONS.find(r => r.type === myReaction.reaction)?.color || 'var(--fb-text-secondary)' : 'var(--fb-text-secondary)',
            }}
            onMouseOver={e => ((e.currentTarget as HTMLButtonElement).style.background = 'var(--fb-hover)')}
            onMouseOut={e => ((e.currentTarget as HTMLButtonElement).style.background = 'transparent')}
          >
            {myReaction ? REACTIONS.find(r => r.type === myReaction.reaction)?.emoji : '👍'} 
            {myReaction ? REACTIONS.find(r => r.type === myReaction.reaction)?.label : 'Like'}
          </button>

          {showReactions && (
            <div
              onMouseEnter={() => setShowReactions(true)}
              onMouseLeave={() => setShowReactions(false)}
              style={{
                position: 'absolute', bottom: '48px', left: '0',
                background: 'white', borderRadius: '24px', padding: '8px 12px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                display: 'flex', gap: '8px', zIndex: 10,
              }}
            >
              {REACTIONS.map(r => (
                <button
                  key={r.type}
                  onClick={() => handleReact(r.type)}
                  title={r.label}
                  style={{
                    fontSize: '28px', cursor: 'pointer',
                    transition: 'transform 0.2s',
                    padding: '4px',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.3) translateY(-4px)')}
                  onMouseLeave={e => (e.currentTarget.style.transform = 'none')}
                >
                  {r.emoji}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={loadComments}
          style={{
            flex: 1, padding: '8px', borderRadius: '6px',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
            fontSize: '14px', fontWeight: 600, color: 'var(--fb-text-secondary)',
          }}
          onMouseEnter={e => (e.currentTarget.style.background = 'var(--fb-hover)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
        >
          💬 Comment
        </button>

        <button
          style={{
            flex: 1, padding: '8px', borderRadius: '6px',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
            fontSize: '14px', fontWeight: 600, color: 'var(--fb-text-secondary)',
          }}
          onMouseEnter={e => (e.currentTarget.style.background = 'var(--fb-hover)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
        >
          ↗️ Share
        </button>
      </div>

      {/* Comments Section */}
      {showComments && (
        <div style={{ padding: '8px 16px' }}>
          <form onSubmit={submitComment} style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
            <img src={user?.avatar} alt="" className="avatar avatar-sm" />
            <div style={{ flex: 1, position: 'relative' }}>
              <input
                type="text"
                placeholder="Write a comment..."
                value={commentText}
                onChange={e => setCommentText(e.target.value)}
                style={{
                  width: '100%', padding: '8px 16px', background: 'var(--fb-gray)',
                  border: 'none', borderRadius: '20px', outline: 'none', fontSize: '15px',
                }}
              />
            </div>
          </form>
          {comments.map((comment: any) => (
            <div key={comment._id} style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
              <Link to={`/profile/${comment.author?._id}`}>
                <img src={comment.author?.avatar} alt="" className="avatar avatar-sm" />
              </Link>
              <div>
                <div style={{ background: 'var(--fb-gray)', borderRadius: '18px', padding: '8px 12px' }}>
                  <Link to={`/profile/${comment.author?._id}`} style={{ fontWeight: 600, fontSize: '13px' }}>
                    {comment.author?.firstName} {comment.author?.lastName}
                  </Link>
                  <p style={{ fontSize: '14px' }}>{comment.content}</p>
                </div>
                <div style={{ display: 'flex', gap: '12px', padding: '4px 12px', fontSize: '12px', color: 'var(--fb-text-secondary)', fontWeight: 600 }}>
                  <span style={{ cursor: 'pointer' }}>Like</span>
                  <span style={{ cursor: 'pointer' }}>Reply</span>
                  <span>{timeAgo(comment.createdAt)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PostCard;
